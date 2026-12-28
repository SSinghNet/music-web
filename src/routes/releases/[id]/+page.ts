import { getRelease } from '#lib/api/catalog.ts';
import { listReleaseReviews } from '#lib/api/library.ts';
import { ReloadablePager } from '#lib/components/library/index.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	release: new Resource(() => getRelease(params.id)),
	reviews: new ReloadablePager((token, size) => listReleaseReviews(params.id, token, size))
});
