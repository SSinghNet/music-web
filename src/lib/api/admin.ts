import type { ArtistCredit, Page, RecordLabel, Release, Tag } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';
import type { Review } from './library.ts';

export type IngestStatus = Schemas['GetIngestStatusResponse'];
export type BackgroundQueue = Schemas['BackgroundQueue'];
export type BackgroundQueueKind = Schemas['BackgroundQueueKind'];
export type QueueFailure = Schemas['QueueFailure'];
export type ScrapeJob = Schemas['ScrapeJob'];
export type MusicBrainzReference = Schemas['MusicBrainzReference'];
export type MetadataCandidate = Schemas['MetadataCandidate'];
export type MetadataArtist = Schemas['MetadataArtist'];
export type MetadataEdition = Schemas['MetadataEdition'];
export type MetadataSearchType = Schemas['MetadataSearchType'];
export type MetadataEntry = {
	id: string;
	release?: MetadataCandidate;
	artist?: MetadataArtist;
};
export type User = Schemas['User'] & { id: string; profile: Schemas['Profile'] };
export type UserChange = Schemas['UpdateUserBody'];

export function getIngestStatus(): Promise<IngestStatus> {
	return read(client.GET('/v1/admin/ingest'));
}

export async function listQueueFailures(
	kind: BackgroundQueueKind,
	page: number
): Promise<Page<QueueFailure>> {
	const found = await read(
		client.GET('/v1/admin/queue-failures', { params: { query: { kind, page } } })
	);
	return { items: found.failures, next: found.next_page_token, total: found.total_size };
}

export async function retryQueueFailure(kind: BackgroundQueueKind, id: string): Promise<number> {
	const body = { kind, ids: [id] };
	return (await read(client.POST('/v1/admin/queue-failures/retry', { body }))).retried_count;
}

export async function retryAllQueueFailures(kind: BackgroundQueueKind): Promise<number> {
	const body = { kind, all: true };
	return (await read(client.POST('/v1/admin/queue-failures/retry', { body }))).retried_count;
}

export async function listScrapeJobs(page: number): Promise<Page<ScrapeJob>> {
	const found = await read(client.GET('/v1/admin/scrape-jobs', { params: { query: { page } } }));
	return { items: found.jobs, next: found.next_page_token, total: found.total_size };
}

export function referenceKey(reference: MusicBrainzReference | undefined): string {
	return [reference?.release_group_id, reference?.edition_id, reference?.recording_id].join('/');
}

export function creditText(credits: ArtistCredit[]): string {
	return credits.map((credit) => credit.name + credit.join_phrase).join('');
}

export async function searchMetadata(
	q: string,
	type: MetadataSearchType,
	token: string
): Promise<Page<MetadataEntry>> {
	const found = await read(
		client.GET('/v1/admin/metadata/search', { params: { query: { q, type, page_token: token } } })
	);
	const releases = found.releases.map((release) => ({
		id: `release ${referenceKey(release.musicbrainz)}`,
		release
	}));
	const artists = found.artists.map((artist) => ({
		id: `artist ${artist.musicbrainz_id}`,
		artist
	}));
	const items: MetadataEntry[] = [...releases, ...artists];
	return { items, next: found.next_page_token, total: 0 };
}

export async function listEditions(releaseGroupId: string): Promise<MetadataEdition[]> {
	const found = await read(
		client.GET('/v1/admin/metadata/release-groups/{id}/editions', {
			params: { path: { id: releaseGroupId } }
		})
	);
	return found.editions;
}

export async function addRelease(reference: MusicBrainzReference): Promise<Release> {
	const added = await read(
		client.POST('/v1/admin/releases', { body: { musicbrainz: trimmed(reference) } })
	);
	return present(added.release);
}

export async function renameTag(id: string, name: string): Promise<Tag> {
	const saved = await read(
		client.PATCH('/v1/admin/tags/{id}', { params: { path: { id } }, body: { name } })
	);
	return present(saved.tag);
}

export async function deleteTag(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/tags/{id}', { params: { path: { id } } }));
}

export async function mergeTag(id: string, intoId: string): Promise<Tag> {
	const merged = await read(
		client.POST('/v1/admin/tags/{id}/merge', {
			params: { path: { id } },
			body: { into_tag_id: intoId }
		})
	);
	return present(merged.tag);
}

export async function renameRecordLabel(id: string, name: string): Promise<RecordLabel> {
	const saved = await read(
		client.PATCH('/v1/admin/record-labels/{id}', { params: { path: { id } }, body: { name } })
	);
	return present(saved.record_label);
}

export async function mergeRecordLabel(id: string, intoId: string): Promise<RecordLabel> {
	const merged = await read(
		client.POST('/v1/admin/record-labels/{id}/merge', {
			params: { path: { id } },
			body: { into_record_label_id: intoId }
		})
	);
	return present(merged.record_label);
}

export async function listUsers(q: string, page: number): Promise<Page<User>> {
	const found = await read(
		client.GET('/v1/admin/users', {
			params: { query: { q: q || undefined, page } }
		})
	);
	return { items: found.users.map(userRow), next: found.next_page_token, total: found.total_size };
}

export async function getUserAccount(id: string): Promise<User> {
	const found = await read(client.GET('/v1/admin/users/{id}', { params: { path: { id } } }));
	return userRow(present(found.user));
}

export async function createUser(
	username: string,
	password: string,
	displayName: string
): Promise<User> {
	const created = await read(
		client.POST('/v1/admin/users', { body: { username, password, display_name: displayName } })
	);
	return userRow(present(created.user));
}

export async function updateUser(id: string, change: UserChange): Promise<User> {
	const saved = await read(
		client.PATCH('/v1/admin/users/{id}', { params: { path: { id } }, body: change })
	);
	return userRow(present(saved.user));
}

export async function deleteUserPicture(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/users/{id}/picture', { params: { path: { id } } }));
}

export async function liftLoginBlock(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/users/{id}/login-block', { params: { path: { id } } }));
}

export async function listReviews(q: string, page: number): Promise<Page<Review>> {
	const found = await read(
		client.GET('/v1/admin/reviews', { params: { query: { q: q || undefined, page } } })
	);
	return { items: found.reviews, next: found.next_page_token, total: found.total_size };
}

export async function deleteUserReview(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/reviews/{id}', { params: { path: { id } } }));
}

function userRow(user: Schemas['User']): User {
	const profile = present(user.profile);
	return { ...user, id: profile.id, profile };
}

export function trimmed(reference: MusicBrainzReference): MusicBrainzReference {
	return {
		release_group_id: reference.release_group_id.trim(),
		edition_id: reference.edition_id.trim(),
		recording_id: reference.recording_id.trim()
	};
}

export function present<T>(value: T | undefined): T {
	if (value === undefined) throw new Error('The answer is empty.');
	return value;
}
