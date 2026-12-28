import { beforeEach, expect, it, vi } from 'vitest';
import { AccessToken } from './access-token.ts';
import { needsSignIn } from './client.ts';

const grant = (token: string, seconds = 900) =>
	Response.json({
		tokens: {
			access_token: token,
			access_token_expires_at: new Date(Date.now() + seconds * 1000).toISOString(),
			refresh_token: ''
		}
	});

const server = vi.fn<typeof fetch>();
const paths = () => server.mock.calls.map(([path]) => path);

beforeEach(() => {
	server.mockReset();
	vi.stubGlobal('fetch', server);
	return () => vi.unstubAllGlobals();
});

it('refreshes once for requests made at the same time', async () => {
	server.mockImplementation(async () => grant('one'));
	const token = new AccessToken();
	expect(await Promise.all([token.get(), token.get(), token.get()])).toEqual(['one', 'one', 'one']);
	expect(await token.get()).toBe('one');
	expect(paths()).toEqual(['/v1/auth/refresh']);
});

it('lets a refresh finish when the page is left, so the new cookie is not lost', async () => {
	server.mockResolvedValueOnce(grant('one'));
	await new AccessToken().get();
	expect(server.mock.calls[0][1]).toMatchObject({ keepalive: true });
});

it('refreshes a token that is about to expire', async () => {
	server.mockResolvedValueOnce(grant('old', 10)).mockResolvedValueOnce(grant('new'));
	const token = new AccessToken();
	expect(await token.get()).toBe('old');
	expect(await token.get()).toBe('new');
});

it('replaces a rejected token only once', async () => {
	server.mockResolvedValueOnce(grant('old')).mockResolvedValueOnce(grant('new'));
	const token = new AccessToken();
	await token.get();
	expect(await Promise.all([token.replace('old'), token.replace('old')])).toEqual(['new', 'new']);
	expect(await token.replace('old')).toBe('new');
	expect(server).toHaveBeenCalledTimes(2);
});

it('reports a session that has ended', async () => {
	server.mockResolvedValue(new Response(null, { status: 401 }));
	const token = new AccessToken();
	token.onlost = vi.fn();
	await expect(token.get()).rejects.toMatchObject({ status: 401 });
	expect(token.onlost).toHaveBeenCalledOnce();
});

it('keeps the session when the server is down, and tries again later', async () => {
	server
		.mockRejectedValueOnce(new TypeError('offline'))
		.mockResolvedValueOnce(new Response(null, { status: 503 }))
		.mockResolvedValueOnce(grant('one'));
	const token = new AccessToken();
	token.onlost = vi.fn();
	await expect(token.get()).rejects.toMatchObject({ status: 0 });
	await expect(token.get()).rejects.toMatchObject({ status: 503 });
	expect(await token.get()).toBe('one');
	expect(token.onlost).not.toHaveBeenCalled();
});

it('does not keep a token that arrives after the session was forgotten', async () => {
	let answer = (_: Response) => {};
	server.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
	const token = new AccessToken();
	const late = token.get();
	await vi.waitFor(() => expect(server).toHaveBeenCalled());
	token.forget();
	answer(grant('late'));
	await expect(late).rejects.toMatchObject({ status: 401 });
	server.mockResolvedValueOnce(grant('fresh'));
	expect(await token.get()).toBe('fresh');
});

it('asks for the refresh token in a cookie when signing in', async () => {
	server.mockResolvedValueOnce(grant('one'));
	const token = new AccessToken();
	await token.login('avery', 'secret');
	expect(server.mock.calls[0][1]).toMatchObject({ method: 'POST', credentials: 'include' });
	expect(JSON.parse(String(server.mock.calls[0][1]?.body))).toEqual({
		username: 'avery',
		password: 'secret',
		refresh_token_in_cookie: true
	});
	expect(await token.get()).toBe('one');
});

it('explains a wrong password', async () => {
	server.mockResolvedValueOnce(new Response(null, { status: 401 }));
	await expect(new AccessToken().login('avery', 'x')).rejects.toThrow(
		'The username or password is wrong.'
	);
});

it.each([
	['GET', '/v1/releases', false],
	['GET', '/v1/metadata', false],
	['GET', '/v1/me', true],
	['GET', '/v1/me/listened', true],
	['GET', '/v1/me/to-listen', true],
	['GET', '/v1/admin/users', true],
	['PUT', '/v1/releases/x/review', true],
	['POST', '/v1/auth/login', false]
])('knows whether %s %s needs a signed-in user', (method, path, needed) => {
	expect(needsSignIn(method, path)).toBe(needed);
});
