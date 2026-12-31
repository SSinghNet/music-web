import type { Page, ReleaseSummary, Tag } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';
import { ApiError } from './errors.ts';

export type Review = Schemas['Review'];
export type List = Schemas['List'];
export type MyList = { list: List; itemId: string };
export type ListItem = Schemas['ListItem'];
export type ReleaseState = Schemas['ReleaseState'];
export type Profile = Schemas['Profile'];
export type UserSummary = Schemas['UserSummary'];
export type ChartKind = Exclude<Schemas['ChartKind'], 'CHART_KIND_UNSPECIFIED'>;
export type ChartEntry = {
	id: string;
	rank: number;
	release: ReleaseSummary;
	score?: number;
	review_count?: number;
};
export type ListenedRelease = {
	id: string;
	release: ReleaseSummary;
	markedAt?: string;
	reviewed: boolean;
	marked: boolean;
};

export type ToListenRelease = { id: string; release: ReleaseSummary; savedAt?: string };

export type TagSort = Exclude<Schemas['TagSort'], 'TAG_SORT_UNSPECIFIED'>;

const largestPage = 100;

export async function listReleaseReviews(releaseId: string, page: number): Promise<Page<Review>> {
	const found = await read(
		client.GET('/v1/releases/{release_id}/reviews', {
			params: { path: { release_id: releaseId }, query: { page } }
		})
	);
	return { items: found.reviews, next: found.next_page_token, total: found.total_size };
}

export async function listRecentReviews(page: number): Promise<Page<Review>> {
	const found = await read(client.GET('/v1/reviews', { params: { query: { page } } }));
	return { items: found.reviews, next: found.next_page_token, total: found.total_size };
}

export async function getReview(id: string): Promise<Review> {
	return present((await read(client.GET('/v1/reviews/{id}', { params: { path: { id } } }))).review);
}

export async function listReleaseStates(releaseIds: string[]): Promise<ReleaseState[]> {
	const found = await read(
		client.GET('/v1/me/release-states', { params: { query: { release_ids: releaseIds } } })
	);
	return found.states;
}

export async function getReleaseState(releaseId: string): Promise<ReleaseState> {
	return present((await listReleaseStates([releaseId]))[0]);
}

export async function putReview(releaseId: string, score: number, text: string): Promise<Review> {
	const saved = await read(
		client.PUT('/v1/releases/{release_id}/review', {
			params: { path: { release_id: releaseId } },
			body: { score, text_markdown: text }
		})
	);
	return present(saved.review);
}

export function deleteReview(releaseId: string): Promise<void> {
	return removed(
		read(
			client.DELETE('/v1/releases/{release_id}/review', {
				params: { path: { release_id: releaseId } }
			})
		)
	);
}

export async function markListened(releaseId: string): Promise<void> {
	await read(
		client.PUT('/v1/releases/{release_id}/listened', {
			params: { path: { release_id: releaseId } }
		})
	);
}

export function unmarkListened(releaseId: string): Promise<void> {
	return removed(
		read(
			client.DELETE('/v1/releases/{release_id}/listened', {
				params: { path: { release_id: releaseId } }
			})
		)
	);
}

export async function listListened(page: number): Promise<Page<ListenedRelease>> {
	const found = await read(client.GET('/v1/me/listened', { params: { query: { page } } }));
	return {
		items: found.releases.flatMap(({ release, marked_at, reviewed, marked }) =>
			release
				? [
						{
							id: release.id,
							release,
							markedAt: marked_at,
							reviewed,
							marked
						}
					]
				: []
		),
		next: found.next_page_token,
		total: found.total_size
	};
}

export async function saveToListen(releaseId: string): Promise<void> {
	await read(
		client.PUT('/v1/releases/{release_id}/to-listen', {
			params: { path: { release_id: releaseId } }
		})
	);
}

export function removeToListen(releaseId: string): Promise<void> {
	return removed(
		read(
			client.DELETE('/v1/releases/{release_id}/to-listen', {
				params: { path: { release_id: releaseId } }
			})
		)
	);
}

export async function listToListen(page: number): Promise<Page<ToListenRelease>> {
	const found = await read(client.GET('/v1/me/to-listen', { params: { query: { page } } }));
	return {
		items: found.releases.flatMap(({ release, saved_at }) =>
			release ? [{ id: release.id, release, savedAt: saved_at }] : []
		),
		next: found.next_page_token,
		total: found.total_size
	};
}

export async function getUserByUsername(username: string): Promise<Profile> {
	const found = await read(
		client.GET('/v1/usernames/{username}', { params: { path: { username } } })
	);
	return present(found.profile);
}

export async function listUserReviews(userId: string, page: number): Promise<Page<Review>> {
	const found = await read(
		client.GET('/v1/users/{user_id}/reviews', {
			params: { path: { user_id: userId }, query: { page } }
		})
	);
	return { items: found.reviews, next: found.next_page_token, total: found.total_size };
}

export async function listUserChartYears(userId: string, kind: ChartKind): Promise<number[]> {
	const found = await read(
		client.GET('/v1/users/{user_id}/chart-years', {
			params: { path: { user_id: userId }, query: { kind } }
		})
	);
	return found.years;
}

export async function listUserChart(
	userId: string,
	kind: ChartKind,
	year: number,
	page: number
): Promise<Page<ChartEntry>> {
	const found = await read(
		client.GET('/v1/users/{user_id}/charts', {
			params: { path: { user_id: userId }, query: { kind, year, page } }
		})
	);
	return chartPage(found);
}

export async function listChartYears(kind: ChartKind): Promise<number[]> {
	return (await read(client.GET('/v1/chart-years', { params: { query: { kind } } }))).years;
}

export async function listChart(
	kind: ChartKind,
	year: number,
	page: number
): Promise<Page<ChartEntry>> {
	return chartPage(
		await read(client.GET('/v1/charts', { params: { query: { kind, year, page } } }))
	);
}

function chartPage(
	found: Schemas['ListUserChartsResponse'] | Schemas['ListChartsResponse']
): Page<ChartEntry> {
	return {
		items: found.entries.flatMap(({ release, ...entry }) =>
			release ? [{ ...entry, id: release.id, release }] : []
		),
		next: found.next_page_token,
		total: found.total_size
	};
}

export async function listUserLists(userId: string, page: number): Promise<Page<List>> {
	const found = await read(
		client.GET('/v1/users/{user_id}/lists', {
			params: { path: { user_id: userId }, query: { page } }
		})
	);
	return { items: found.lists, next: found.next_page_token, total: found.total_size };
}

export async function listMyLists(releaseId: string): Promise<MyList[]> {
	const lists = new Map<string, MyList>();
	let token = '';
	do {
		const found = await read(
			client.GET('/v1/me/lists', {
				params: { query: { release_id: releaseId, page_token: token, page_size: largestPage } }
			})
		);
		for (const { list, item_id } of found.lists) {
			if (list) lists.set(list.id, { list, itemId: item_id });
		}
		token = found.next_page_token;
	} while (token !== '');
	return [...lists.values()];
}

export async function createList(name: string, description: string): Promise<List> {
	return present((await read(client.POST('/v1/lists', { body: { name, description } }))).list);
}

export async function getList(id: string): Promise<List> {
	return present((await read(client.GET('/v1/lists/{id}', { params: { path: { id } } }))).list);
}

export async function updateList(id: string, name: string, description: string): Promise<List> {
	const updated = await read(
		client.PATCH('/v1/lists/{id}', { params: { path: { id } }, body: { name, description } })
	);
	return present(updated.list);
}

export function deleteList(id: string): Promise<void> {
	return removed(read(client.DELETE('/v1/lists/{id}', { params: { path: { id } } })));
}

export async function listListItems(listId: string, page: number): Promise<Page<ListItem>> {
	const found = await read(
		client.GET('/v1/lists/{list_id}/items', {
			params: { path: { list_id: listId }, query: { page } }
		})
	);
	return { items: found.items, next: found.next_page_token, total: found.total_size };
}

export async function addListItem(listId: string, releaseId: string): Promise<ListItem> {
	const added = await read(
		client.POST('/v1/lists/{list_id}/items', {
			params: { path: { list_id: listId } },
			body: { release_id: releaseId }
		})
	);
	return present(added.item);
}

export async function moveListItem(
	listId: string,
	itemId: string,
	position: number
): Promise<void> {
	await read(
		client.PATCH('/v1/lists/{list_id}/items/{item_id}', {
			params: { path: { list_id: listId, item_id: itemId } },
			body: { position }
		})
	);
}

export function removeListItem(listId: string, itemId: string): Promise<void> {
	return removed(
		read(
			client.DELETE('/v1/lists/{list_id}/items/{item_id}', {
				params: { path: { list_id: listId, item_id: itemId } }
			})
		)
	);
}

export async function listSortedTags(sort: TagSort, page: number): Promise<Page<Tag>> {
	const found = await read(client.GET('/v1/tags', { params: { query: { sort, page } } }));
	return { items: found.tags, next: found.next_page_token, total: found.total_size };
}

export async function removed(request: Promise<unknown>): Promise<void> {
	try {
		await request;
	} catch (error) {
		if (!(error instanceof ApiError && error.status === 404)) throw error;
	}
}

function present<T>(value: T | undefined): T {
	if (value === undefined) throw new Error('The answer is empty.');
	return value;
}
