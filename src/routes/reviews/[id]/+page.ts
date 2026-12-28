import { getReview } from '#lib/api/library.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	review: keep(`review ${params.id}`, () => new Resource(() => getReview(params.id)))
});
