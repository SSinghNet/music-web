import { client, read, type Schemas } from './client';

export type Release = Schemas['Release'];
export type ReleaseSummary = Schemas['ReleaseSummary'];
export type ReleaseType = Schemas['ReleaseType'];
export type ReleaseSort = Schemas['ReleaseSort'];
export type NewMusicItem = Schemas['NewMusicItem'];
export type NewMusicMention = Schemas['NewMusicMention'];
export type Artist = Schemas['Artist'];
export type ArtistSummary = Schemas['ArtistSummary'];
export type ArtistCredit = Schemas['ArtistCredit'];
export type Tag = Schemas['v1.Tag'];
export type Medium = Schemas['Medium'];
export type Link = Schemas['Link'];
export type SourcedText = Schemas['SourcedText'];
export type ImageCredit = Schemas['ImageCredit'];
export type PartialDate = Schemas['Date'];

const fullRows = 24;

export type Page<T> = { items: T[]; next: string; total: number };

export type NewMusicFilters = { sources: string[]; labels: string[]; types: ReleaseType[] };
export type ReleaseFilters = {
	types: ReleaseType[];
	sort: ReleaseSort;
	fromYear?: number;
	toYear?: number;
};

export async function listNewMusic(
	filters: NewMusicFilters,
	token: string,
	size?: number
): Promise<Page<NewMusicItem>> {
	const found = await read(
		client.GET('/v1/new-music', {
			params: {
				query: {
					sources: filters.sources,
					special_labels: filters.labels,
					types: filters.types,
					page_size: size,
					page_token: token
				}
			}
		})
	);
	return { items: found.items, next: found.next_page_token, total: found.total_size };
}

export function getNewMusicFilters() {
	return read(client.GET('/v1/new-music/filters'));
}

export async function listReleases(
	filters: ReleaseFilters,
	token: string
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/releases', {
			params: {
				query: {
					types: filters.types,
					sort: filters.sort,
					'released_from.year': filters.fromYear,
					'released_to.year': filters.toYear,
					page_size: fullRows,
					page_token: token
				}
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

export type ReleaseYears = { first: number; last: number };

export async function getReleaseYears(): Promise<ReleaseYears> {
	const [first, last] = await Promise.all(
		(['RELEASE_SORT_OLDEST', 'RELEASE_SORT_NEWEST'] as const).map(async (sort) => {
			const found = await read(
				client.GET('/v1/releases', { params: { query: { sort, page_size: 1 } } })
			);
			return found.releases[0]?.release_date?.year ?? 0;
		})
	);
	return { first, last };
}

export async function getRelease(id: string): Promise<Release> {
	return present(
		(await read(client.GET('/v1/releases/{id}', { params: { path: { id } } }))).release
	);
}

export async function listArtists(token: string): Promise<Page<ArtistSummary>> {
	const found = await read(client.GET('/v1/artists', { params: { query: { page_token: token } } }));
	return { items: found.artists, next: found.next_page_token, total: found.total_size };
}

export async function getArtist(id: string): Promise<Artist> {
	return present((await read(client.GET('/v1/artists/{id}', { params: { path: { id } } }))).artist);
}

export async function listArtistReleases(
	id: string,
	filters: ReleaseFilters,
	token: string
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/artists/{id}/releases', {
			params: {
				path: { id },
				query: { types: filters.types, sort: filters.sort, page_size: fullRows, page_token: token }
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

export async function listTags(token: string): Promise<Page<Tag>> {
	const found = await read(client.GET('/v1/tags', { params: { query: { page_token: token } } }));
	return { items: found.tags, next: found.next_page_token, total: found.total_size };
}

export async function getTag(id: string): Promise<Tag> {
	return present((await read(client.GET('/v1/tags/{id}', { params: { path: { id } } }))).tag);
}

export async function listTagReleases(
	id: string,
	filters: ReleaseFilters,
	token: string
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/tags/{id}/releases', {
			params: {
				path: { id },
				query: { types: filters.types, sort: filters.sort, page_size: fullRows, page_token: token }
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

function search(q: string, type: Schemas['SearchType'], token: string) {
	return read(
		client.GET('/v1/search', { params: { query: { q, types: [type], page_token: token } } })
	);
}

export async function searchReleases(q: string, token: string): Promise<Page<ReleaseSummary>> {
	const found = await search(q, 'SEARCH_TYPE_RELEASE', token);
	return { items: found.releases, next: found.next_page_token, total: found.total_releases };
}

export async function searchArtists(q: string, token: string): Promise<Page<ArtistSummary>> {
	const found = await search(q, 'SEARCH_TYPE_ARTIST', token);
	return { items: found.artists, next: found.next_page_token, total: found.total_artists };
}

export async function searchLists(q: string, token: string): Promise<Page<Schemas['List']>> {
	const found = await search(q, 'SEARCH_TYPE_LIST', token);
	return { items: found.lists, next: found.next_page_token, total: found.total_lists };
}

export async function searchTags(q: string, token: string): Promise<Page<Tag>> {
	const found = await search(q, 'SEARCH_TYPE_TAG', token);
	return { items: found.tags, next: found.next_page_token, total: found.total_tags };
}

function present<T>(value: T | undefined): T {
	if (value === undefined) {
		throw new Error('The answer is empty.');
	}
	return value;
}
