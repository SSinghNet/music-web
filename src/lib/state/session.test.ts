import { beforeEach, expect, it, vi } from 'vitest';
import { accessToken } from '#lib/api/access-token.ts';
import { Session } from './session.svelte.ts';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'http://app.test'));

const key = 'signed-in-user';
const avery = { id: 'user-1', username: 'avery', display_name: 'Avery', bio: '', picture_url: '' };
const blake = { ...avery, id: 'user-2', username: 'blake' };
const tokens = {
	access_token: 'one',
	access_token_expires_at: new Date(Date.now() + 900_000).toISOString(),
	refresh_token: ''
};

const server = vi.fn<(path: string) => Response>();

function answer(answers: Record<string, () => Response>) {
	server.mockImplementation((path) => answers[path]?.() ?? new Response(null, { status: 404 }));
}

const signedInAs = (profile: object) => ({
	'/v1/auth/login': () => Response.json({ tokens }),
	'/v1/auth/refresh': () => Response.json({ tokens }),
	'/v1/auth/logout': () => Response.json({}),
	'/v1/me': () => Response.json({ profile, admin: false })
});

beforeEach(() => {
	localStorage.clear();
	accessToken.forget();
	server.mockReset();
	vi.stubGlobal('fetch', async (input: string | Request) =>
		server(new URL(typeof input === 'string' ? input : input.url).pathname)
	);
	return () => vi.unstubAllGlobals();
});

it('asks for nothing when nobody signed in here', async () => {
	await new Session().start();
	expect(server).not.toHaveBeenCalled();
});

it('continues a session after a reload', async () => {
	localStorage.setItem(key, avery.id);
	answer(signedInAs(avery));
	const session = new Session();
	const started = session.start();
	expect(session).toMatchObject({ starting: true, user: avery.id });
	await started;
	expect(session).toMatchObject({ profile: avery, starting: false });
});

it('ends when the server no longer knows the session', async () => {
	localStorage.setItem(key, avery.id);
	answer({ '/v1/auth/refresh': () => new Response(null, { status: 401 }) });
	const session = new Session();
	await session.start();
	expect(session).toMatchObject({ profile: undefined, error: undefined, starting: false });
	expect(localStorage.getItem(key)).toBeNull();
});

it('stays when the server is down', async () => {
	localStorage.setItem(key, avery.id);
	answer({ '/v1/auth/refresh': () => new Response(null, { status: 503 }) });
	const session = new Session();
	await session.start();
	expect(session.error?.message).toContain('could not answer');
	expect(session.user).toBeUndefined();
	answer(signedInAs(avery));
	await session.start();
	expect(session).toMatchObject({ profile: avery, user: avery.id, error: undefined });
});

it('signs in and out without storing a token', async () => {
	answer(signedInAs(avery));
	const session = new Session();
	await session.signIn('avery', 'secret');
	expect(session.profile).toEqual(avery);
	expect({ ...localStorage }).toEqual({ [key]: avery.id });
	await session.signOut();
	expect(session).toMatchObject({ profile: undefined, user: undefined });
	expect(localStorage).toHaveLength(0);
});

it('follows another tab that signs out or changes the user', async () => {
	answer(signedInAs(avery));
	const session = new Session();
	await session.signIn('avery', 'secret');
	localStorage.setItem(key, blake.id);
	answer(signedInAs(blake));
	session.followOtherTabs(new StorageEvent('storage', { key }));
	await vi.waitFor(() => expect(session.profile).toEqual(blake));
	localStorage.removeItem(key);
	session.followOtherTabs(new StorageEvent('storage', { key }));
	expect(session.profile).toBeUndefined();
});

function answerLater() {
	let answer = (_: Response) => {};
	const later = new Promise<Response>((resolve) => (answer = resolve));
	return { later, answer };
}

it('ignores a slow start after another tab changed the user', async () => {
	localStorage.setItem(key, avery.id);
	const slow = answerLater();
	const asked = vi.fn();
	answer(signedInAs(blake));
	const quick = globalThis.fetch;
	vi.stubGlobal('fetch', async (input: string | Request) => {
		if (typeof input === 'string' || asked.mock.calls.length > 0) return quick(input);
		asked();
		return slow.later;
	});
	const session = new Session();
	const started = session.start();
	await vi.waitFor(() => expect(asked).toHaveBeenCalled());
	localStorage.setItem(key, blake.id);
	session.followOtherTabs(new StorageEvent('storage', { key }));
	await vi.waitFor(() => expect(session.profile).toEqual(blake));
	slow.answer(Response.json({ profile: avery, admin: true }));
	await started;
	expect(session).toMatchObject({ profile: blake, admin: false, starting: false });
	expect(localStorage.getItem(key)).toBe(blake.id);
});

it('stays signed in when another tab changes the user during a refresh', async () => {
	localStorage.setItem(key, avery.id);
	const slow = answerLater();
	const asked = vi.fn();
	answer(signedInAs(blake));
	const quick = globalThis.fetch;
	vi.stubGlobal('fetch', async (input: string | Request) => {
		if (asked.mock.calls.length > 0) return quick(input);
		asked();
		return slow.later;
	});
	const session = new Session();
	const started = session.start();
	await vi.waitFor(() => expect(asked).toHaveBeenCalled());
	localStorage.setItem(key, blake.id);
	session.followOtherTabs(new StorageEvent('storage', { key }));
	await vi.waitFor(() => expect(session.profile).toEqual(blake));
	slow.answer(Response.json({ tokens }));
	await started;
	expect(session.profile).toEqual(blake);
	expect(localStorage.getItem(key)).toBe(blake.id);
});

it('notices a change made while the browser had put the page away', async () => {
	answer(signedInAs(avery));
	const session = new Session();
	await session.signIn('avery', 'secret');
	localStorage.removeItem(key);
	session.followAfterReturn(new PageTransitionEvent('pageshow', { persisted: false }));
	expect(session.profile).toEqual(avery);
	session.followAfterReturn(new PageTransitionEvent('pageshow', { persisted: true }));
	expect(session.profile).toBeUndefined();
});
