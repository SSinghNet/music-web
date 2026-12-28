import { getRelease } from '#lib/api/catalog.ts';
import { listReleaseReviews } from '#lib/api/library.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	release: keep(`release ${params.id}`, () => new Resource(() => getRelease(params.id))),
	reviews: keep(
		`release reviews ${params.id}`,
		() => new Pager((token) => listReleaseReviews(params.id, token))
	)
});
