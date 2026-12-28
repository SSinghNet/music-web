import { present, trimmed, type MetadataCandidate, type MusicBrainzReference } from './admin.ts';
import type { Page, PartialDate, Release } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';

export type PendingItem = Schemas['PendingItem'];
export type PendingKind = Schemas['PendingKind'];
export type PendingStatus = Schemas['PendingStatus'];
export type RetryAttempt = Schemas['RetryAttempt'];
export type PendingDetail = { item: PendingItem; attempts: RetryAttempt[] };
export type PendingFilters = {
	q: string;
	kinds: PendingKind[];
	statuses: PendingStatus[];
	sources: string[];
	from?: PartialDate;
	to?: PartialDate;
};

const mostDismissed = 100;

export async function listPending(
	filters: PendingFilters,
	token: string,
	size?: number
): Promise<Page<PendingItem>> {
	const found = await read(
		client.GET('/v1/admin/pending', {
			params: {
				query: {
					q: filters.q || undefined,
					kinds: filters.kinds,
					statuses: filters.statuses,
					sources: filters.sources,
					'created_from.year': filters.from?.year,
					'created_from.month': filters.from?.month,
					'created_from.day': filters.from?.day,
					'created_to.year': filters.to?.year,
					'created_to.month': filters.to?.month,
					'created_to.day': filters.to?.day,
					page_token: token,
					page_size: size
				}
			}
		})
	);
	return { items: found.items, next: found.next_page_token, total: found.total_size };
}

export async function getPending(id: string): Promise<PendingDetail> {
	const found = await read(
		client.GET('/v1/admin/pending/{id}', {
			params: { path: { id }, query: { without_candidates: true } }
		})
	);
	return { item: present(found.item), attempts: found.attempts };
}

export function getPendingFilters() {
	return read(client.GET('/v1/admin/pending/filters'));
}

export async function listCandidates(id: string): Promise<MetadataCandidate[]> {
	const found = await read(
		client.GET('/v1/admin/pending/{id}/candidates', { params: { path: { id } } })
	);
	return found.candidates;
}

export async function resolvePending(
	id: string,
	reference: MusicBrainzReference | undefined,
	score: number | undefined
): Promise<Release> {
	const resolved = await read(
		client.POST('/v1/admin/pending/{id}/resolve', {
			params: { path: { id } },
			body: { musicbrainz: reference && trimmed(reference), score }
		})
	);
	return present(resolved.release);
}

export async function retryPending(id: string): Promise<PendingItem> {
	const retried = await read(
		client.POST('/v1/admin/pending/{id}/retry', { params: { path: { id } }, body: {} })
	);
	return present(retried.item);
}

export async function retryEscalated(sources: string[]): Promise<number> {
	return (await read(client.POST('/v1/admin/pending/retry', { body: { sources } }))).retried_count;
}

export async function dismissPending(id: string): Promise<void> {
	await read(client.POST('/v1/admin/pending/{id}/dismiss', { params: { path: { id } }, body: {} }));
}

export async function dismissPendingItems(ids: string[]): Promise<number> {
	let dismissed = 0;
	for (let start = 0; start < ids.length; start += mostDismissed) {
		const some = ids.slice(start, start + mostDismissed);
		const answer = await read(client.POST('/v1/admin/pending/dismiss', { body: { ids: some } }));
		dismissed += answer.dismissed_count;
	}
	return dismissed;
}

export async function restorePending(id: string): Promise<PendingItem> {
	const restored = await read(
		client.POST('/v1/admin/pending/{id}/restore', { params: { path: { id } }, body: {} })
	);
	return present(restored.item);
}
