import { getRelease } from '#lib/api/catalog.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => ({
	release: new Resource(() => getRelease(params.id))
});
