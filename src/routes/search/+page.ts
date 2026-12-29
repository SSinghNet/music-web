import {
	searchArtists,
	searchLists,
	searchRecordLabels,
	searchReleases,
	searchTags
} from '#lib/api/catalog.ts';
import { keep } from '#lib/state/kept.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const query = url.searchParams.get('q')?.trim() ?? '';
	if (query === '') return { query, results: undefined };
	return {
		query,
		results: {
			releases: keep(
				`releases found ${query}`,
				() => new Pager((page) => searchReleases(query, page))
			),
			artists: keep(
				`artists found ${query}`,
				() => new Pager((page) => searchArtists(query, page))
			),
			labels: keep(
				`labels found ${query}`,
				() => new Pager((page) => searchRecordLabels(query, page))
			),
			tags: keep(`tags found ${query}`, () => new Pager((page) => searchTags(query, page))),
			lists: keep(`lists found ${query}`, () => new Pager((page) => searchLists(query, page)))
		}
	};
};
