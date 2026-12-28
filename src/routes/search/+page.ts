import { searchArtists, searchLists, searchReleases, searchTags } from '#lib/api/catalog.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const query = url.searchParams.get('q')?.trim() ?? '';
	if (query === '') return { query, results: undefined };
	return {
		query,
		results: {
			releases: new Pager((token) => searchReleases(query, token)),
			artists: new Pager((token) => searchArtists(query, token)),
			tags: new Pager((token) => searchTags(query, token)),
			lists: new Pager((token) => searchLists(query, token))
		}
	};
};
