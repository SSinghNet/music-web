import { getList, listListItems } from '#lib/api/library.ts';
import { ReloadablePager } from '#lib/components/library/index.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	list: new Resource(() => getList(params.id)),
	items: new ReloadablePager((token, size) => listListItems(params.id, token, size))
});
