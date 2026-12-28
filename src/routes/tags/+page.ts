import { listSortedTags } from '#lib/api/library.ts';
import { tagSort, tagSortChoice } from '#lib/components/catalog/index.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const sort = tagSortChoice(url.searchParams);
	return { sort, tags: new Pager((token) => listSortedTags(tagSort(sort), token)) };
};
