import { beforeEach, expect, it, vi } from 'vitest';
import { accessToken } from './access-token.ts';
import {
	addRelease,
	albumPick,
	completeLink,
	LinkEnded,
	listPlays,
	startLink,
	trackPick
} from './spotify.ts';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'http://app.test'));

const track = {
	title: 'Hunter',
	url: 'https://open.spotify.com/track/1',
	artists: [{ name: 'Björk', url: '' }],
	album: {
		title: 'Homogenic',
		url: '',
		artists: [{ name: 'Björk', url: '' }],
		release_date: { year: 1997, month: 9, day: 22 },
		cover_url: ''
	}
};

const server = vi.fn<(request: Request) => Response>();
const answer = (status: number, body: object) =>
	server.mockImplementation(() => Response.json(body, { status }));

beforeEach(() => {
	vi.spyOn(accessToken, 'get').mockResolvedValue('token');
	vi.stubGlobal('fetch', async (request: Request) => server(request));
	return () => vi.unstubAllGlobals();
});

it.each([
	'https://accounts.spotify.com.example.com/authorize',
	'http://accounts.spotify.com/authorize',
	'https://accounts.spotify.com@example.com/',
	'javascript:alert(1)',
	''
])('refuses to send the user to "%s"', async (authorize_url) => {
	answer(200, { authorize_url });
	await expect(startLink()).rejects.toThrow('not Spotify’s');
});

it('accepts the address of Spotify', async () => {
	const authorize_url = 'https://accounts.spotify.com/authorize?state=a';
	answer(200, { authorize_url });
	expect(await startLink()).toBe(authorize_url);
});

it('keeps plays out of the browser cache, and leaves out duplicates and empty plays', async () => {
	const play = { track, played_at: '2026-12-27T10:00:00Z' };
	answer(200, { recent: [play, play, { played_at: '2026-12-27T09:00:00Z' }] });
	const { nowPlaying, recent } = await listPlays();
	expect(nowPlaying).toBeUndefined();
	expect(recent).toMatchObject([{ track, playedAt: play.played_at }]);
	expect(server.mock.calls[0][0].cache).toBe('no-store');
});

it('tells an ended link from a refused request', async () => {
	answer(400, { message: 'not linked', details: [] });
	await expect(listPlays()).rejects.toBeInstanceOf(LinkEnded);
	answer(400, { details: [{ field_violations: [{ field: 'title', description: 'is long' }] }] });
	const refused = addRelease({ title: 'a', artists: ['b'] });
	await expect(refused).rejects.toMatchObject({ problems: [{ field: 'title' }] });
	await expect(refused).rejects.not.toBeInstanceOf(LinkEnded);
});

it('explains an expired state', async () => {
	answer(400, { details: [{ field_violations: [{ field: 'state', description: 'is old' }] }] });
	await expect(completeLink('a', 'b')).rejects.toMatchObject({
		message: 'This link attempt has expired or is not yours.',
		problems: []
	});
});

it('picks an album or a track with its release date', () => {
	const release_date = track.album.release_date;
	expect(albumPick(track)).toEqual({
		title: 'Homogenic',
		artists: ['Björk'],
		type: 'RELEASE_TYPE_ALBUM',
		release_date
	});
	expect(trackPick(track)).toMatchObject({ title: 'Hunter', type: 'RELEASE_TYPE_TRACK' });
});

it('offers nothing to pick for a local file without names', () => {
	const local = { title: 'File', url: '', artists: [{ name: '', url: '' }] };
	expect(albumPick(local)).toBeUndefined();
	expect(trackPick(local)).toBeUndefined();
});
