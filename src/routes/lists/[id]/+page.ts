import { getList, listListItems } from '#lib/api/library.ts';
import { ReloadablePager } from '#lib/components/library/index.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	list: keep(`list ${params.id}`, () => new Resource(() => getList(params.id))),
	items: keep(
		`list items ${params.id}`,
		() => new ReloadablePager((token, size) => listListItems(params.id, token, size))
	)
});
