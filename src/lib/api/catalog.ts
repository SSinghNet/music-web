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
export type RecordLabel = Schemas['RecordLabel'];
export type RecordLabelDetails = Schemas['RecordLabelDetails'];
export type DescribedRecordLabel = RecordLabel & { details?: RecordLabelDetails };
export type ReleaseRecordLabel = Schemas['ReleaseRecordLabel'];
export type RecordLabelSort = Exclude<Schemas['RecordLabelSort'], 'RECORD_LABEL_SORT_UNSPECIFIED'>;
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
	page: number,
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
					page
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
	page: number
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
					page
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

export async function listArtists(page: number): Promise<Page<ArtistSummary>> {
	const found = await read(client.GET('/v1/artists', { params: { query: { page } } }));
	return { items: found.artists, next: found.next_page_token, total: found.total_size };
}

export async function getArtist(id: string): Promise<Artist> {
	return present((await read(client.GET('/v1/artists/{id}', { params: { path: { id } } }))).artist);
}

export async function listArtistReleases(
	id: string,
	filters: ReleaseFilters,
	page: number
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/artists/{id}/releases', {
			params: {
				path: { id },
				query: { types: filters.types, sort: filters.sort, page_size: fullRows, page }
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

export async function listTags(page: number): Promise<Page<Tag>> {
	const found = await read(client.GET('/v1/tags', { params: { query: { page } } }));
	return { items: found.tags, next: found.next_page_token, total: found.total_size };
}

export async function getTag(id: string): Promise<Tag> {
	return present((await read(client.GET('/v1/tags/{id}', { params: { path: { id } } }))).tag);
}

export async function listTagReleases(
	id: string,
	filters: ReleaseFilters,
	page: number
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/tags/{id}/releases', {
			params: {
				path: { id },
				query: { types: filters.types, sort: filters.sort, page_size: fullRows, page }
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

export async function listRecordLabels(
	sort: RecordLabelSort,
	page: number
): Promise<Page<RecordLabel>> {
	const found = await read(client.GET('/v1/record-labels', { params: { query: { sort, page } } }));
	return { items: found.record_labels, next: found.next_page_token, total: found.total_size };
}

export async function getRecordLabel(id: string): Promise<DescribedRecordLabel> {
	const found = await read(client.GET('/v1/record-labels/{id}', { params: { path: { id } } }));
	return { ...present(found.record_label), details: found.details };
}

export async function listRecordLabelReleases(
	id: string,
	filters: ReleaseFilters,
	page: number
): Promise<Page<ReleaseSummary>> {
	const found = await read(
		client.GET('/v1/record-labels/{id}/releases', {
			params: {
				path: { id },
				query: { types: filters.types, sort: filters.sort, page_size: fullRows, page }
			}
		})
	);
	return { items: found.releases, next: found.next_page_token, total: found.total_size };
}

function search(q: string, type: Schemas['SearchType'], page: number) {
	return read(client.GET('/v1/search', { params: { query: { q, types: [type], page } } }));
}

export async function searchReleases(q: string, page: number): Promise<Page<ReleaseSummary>> {
	const found = await search(q, 'SEARCH_TYPE_RELEASE', page);
	return { items: found.releases, next: found.next_page_token, total: found.total_releases };
}

export async function searchArtists(q: string, page: number): Promise<Page<ArtistSummary>> {
	const found = await search(q, 'SEARCH_TYPE_ARTIST', page);
	return { items: found.artists, next: found.next_page_token, total: found.total_artists };
}

export async function searchLists(q: string, page: number): Promise<Page<Schemas['List']>> {
	const found = await search(q, 'SEARCH_TYPE_LIST', page);
	return { items: found.lists, next: found.next_page_token, total: found.total_lists };
}

export async function searchTags(q: string, page: number): Promise<Page<Tag>> {
	const found = await search(q, 'SEARCH_TYPE_TAG', page);
	return { items: found.tags, next: found.next_page_token, total: found.total_tags };
}

export async function searchRecordLabels(q: string, page: number): Promise<Page<RecordLabel>> {
	const found = await search(q, 'SEARCH_TYPE_RECORD_LABEL', page);
	return {
		items: found.record_labels,
		next: found.next_page_token,
		total: found.total_record_labels
	};
}

function present<T>(value: T | undefined): T {
	if (value === undefined) {
		throw new Error('The answer is empty.');
	}
	return value;
}
