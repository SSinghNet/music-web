import { client, read, type Schemas } from './client.ts';

export type Statistics = Schemas['GetUserStatisticsResponse'];

export function getStatistics(userId: string, year: number | undefined): Promise<Statistics> {
	return read(
		client.GET('/v1/users/{user_id}/statistics', {
			params: { path: { user_id: userId }, query: { year } }
		})
	);
}
