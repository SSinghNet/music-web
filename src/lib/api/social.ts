import type { Page } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';
import type { UserSummary } from './library.ts';

export type Activity = Schemas['Activity'];
export type FollowState = Schemas['GetFollowStateResponse'];
export type Statistics = Schemas['GetUserStatisticsResponse'];
export type ExportKind = Exclude<Schemas['ExportKind'], 'EXPORT_KIND_UNSPECIFIED'>;
export type ExportedFile = Schemas['ExportMyDataResponse'];
export type FollowDirection = 'followers' | 'following';

export function getFollowState(userId: string): Promise<FollowState> {
	return read(client.GET('/v1/me/following/{user_id}', { params: { path: { user_id: userId } } }));
}

export async function follow(userId: string): Promise<void> {
	await read(client.PUT('/v1/me/following/{user_id}', { params: { path: { user_id: userId } } }));
}

export async function unfollow(userId: string): Promise<void> {
	await read(
		client.DELETE('/v1/me/following/{user_id}', { params: { path: { user_id: userId } } })
	);
}

export async function listFollows(
	userId: string,
	direction: FollowDirection,
	token: string
): Promise<Page<UserSummary>> {
	const params = { path: { user_id: userId }, query: { page_token: token } };
	const found = await read(
		direction === 'followers'
			? client.GET('/v1/users/{user_id}/followers', { params })
			: client.GET('/v1/users/{user_id}/following', { params })
	);
	return { items: found.users, next: found.next_page_token, total: found.total_size };
}

export async function listFeed(token: string): Promise<Page<Activity>> {
	const found = await read(client.GET('/v1/me/feed', { params: { query: { page_token: token } } }));
	return { items: found.activities, next: found.next_page_token, total: 0 };
}

export function getStatistics(userId: string, year: number | undefined): Promise<Statistics> {
	return read(
		client.GET('/v1/users/{user_id}/statistics', {
			params: { path: { user_id: userId }, query: { year } }
		})
	);
}

export function exportMyData(kind: ExportKind): Promise<ExportedFile> {
	return read(client.GET('/v1/me/export', { params: { query: { kind } } }));
}
