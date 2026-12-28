import { expect, it, vi } from 'vitest';
import { accessToken } from './access-token.ts';
import { client } from './client.ts';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'https://example.com/music/'));

it('signs requests to an API address with a folder and a closing slash', async () => {
	const server = vi.fn<typeof fetch>(async (input) =>
		Response.json(
			typeof input === 'string'
				? { tokens: { access_token: 'one', access_token_expires_at: '2099-01-01T00:00:00Z' } }
				: {}
		)
	);
	vi.stubGlobal('fetch', server);
	accessToken.forget();
	await client.GET('/v1/me');
	const [refresh, me] = server.mock.calls.map(([input]) => input);
	expect(refresh).toBe('https://example.com/music/v1/auth/refresh');
	expect(me).toMatchObject({ url: 'https://example.com/music/v1/me' });
	expect((me as Request).headers.get('Authorization')).toBe('Bearer one');
	vi.unstubAllGlobals();
});
