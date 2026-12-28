import { searchArtists, searchLists, searchReleases, searchTags } from '#lib/api/catalog.ts';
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
				() => new Pager((token) => searchReleases(query, token))
			),
			artists: keep(
				`artists found ${query}`,
				() => new Pager((token) => searchArtists(query, token))
			),
			tags: keep(`tags found ${query}`, () => new Pager((token) => searchTags(query, token))),
			lists: keep(`lists found ${query}`, () => new Pager((token) => searchLists(query, token)))
		}
	};
};
