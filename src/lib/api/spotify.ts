import { client, read, type Schemas } from './client';
import { ApiError } from './errors';

export type SpotifyLink = Schemas['GetSpotifyLinkResponse'];
export type SpotifyTrack = Schemas['SpotifyTrack'];
export type SpotifyName = Schemas['SpotifyName'];
export type SpotifyNowPlaying = Schemas['SpotifyNowPlaying'] & { track: SpotifyTrack };
export type SpotifyPlay = { id: string; track: SpotifyTrack; playedAt?: string };
export type SpotifyPlays = { nowPlaying?: SpotifyNowPlaying; recent: SpotifyPlay[] };
export type SpotifyPick = Required<Pick<Schemas['AddSpotifyReleaseRequest'], 'title' | 'artists'>> &
	Pick<Schemas['AddSpotifyReleaseRequest'], 'type' | 'release_date'>;

const authorizeOrigin = 'https://accounts.spotify.com';

export class LinkEnded extends ApiError {
	constructor() {
		super(400, 'Spotify is not linked, or the link has ended.');
	}
}

async function explained<T>(work: Promise<T>, messages: Record<number, string>): Promise<T> {
	try {
		return await work;
	} catch (error) {
		if (!(error instanceof ApiError)) throw error;
		if (error.status === 400 && error.problems.length === 0) throw new LinkEnded();
		throw new ApiError(error.status, messages[error.status] ?? error.message, error.problems);
	}
}

export function getLink(): Promise<SpotifyLink> {
	return read(client.GET('/v1/me/spotify'));
}

export async function startLink(): Promise<string> {
	const { authorize_url } = await read(client.POST('/v1/me/spotify/link', { body: {} }));
	if (!URL.canParse(authorize_url) || new URL(authorize_url).origin !== authorizeOrigin) {
		throw new ApiError(0, 'The server gave an address that is not Spotify’s.');
	}
	return authorize_url;
}

export async function completeLink(code: string, state: string): Promise<void> {
	try {
		await read(client.POST('/v1/me/spotify/link/complete', { body: { code, state } }));
	} catch (error) {
		if (error instanceof ApiError && error.status === 400) {
			throw new ApiError(400, 'This link attempt has expired or is not yours.');
		}
		throw error;
	}
}

export async function deleteLink(): Promise<void> {
	await read(client.DELETE('/v1/me/spotify'));
}

export async function listPlays(): Promise<SpotifyPlays> {
	const { now_playing, recent } = await explained(
		read(client.GET('/v1/me/spotify/plays', { cache: 'no-store' })),
		{
			403: 'Spotify refused. Your Spotify account may not be allowed to use this app yet.',
			429: 'Spotify is not available right now. Try again later.'
		}
	);
	const plays = new Map<string, SpotifyPlay>();
	for (const { track, played_at } of recent) {
		if (!track) continue;
		const id = `${played_at} ${track.url} ${track.title}`;
		plays.set(id, { id, track, playedAt: played_at });
	}
	return {
		nowPlaying: now_playing?.track && { ...now_playing, track: now_playing.track },
		recent: [...plays.values()]
	};
}

export function albumPick({ album }: SpotifyTrack): SpotifyPick | undefined {
	return album && pick(album.title, album.artists, 'RELEASE_TYPE_ALBUM', album.release_date);
}

export function trackPick({ title, artists, album }: SpotifyTrack): SpotifyPick | undefined {
	return pick(title, artists, 'RELEASE_TYPE_TRACK', album?.release_date);
}

function pick(
	title: string,
	artists: SpotifyName[],
	type: Schemas['ReleaseType'],
	release_date?: Schemas['Date']
): SpotifyPick | undefined {
	const names = artists.map(({ name }) => name).filter((name) => name.trim() !== '');
	if (title.trim() === '' || names.length === 0) return undefined;
	return { title, artists: names, type, release_date };
}

export async function addRelease(picked: SpotifyPick): Promise<string> {
	const { release } = await explained(
		read(client.POST('/v1/me/spotify/releases', { body: picked })),
		{ 404: 'MusicBrainz has no clear match for this yet.' }
	);
	if (!release) throw new Error('The answer is empty.');
	return release.id;
}
