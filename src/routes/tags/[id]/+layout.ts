import { getTag } from '#lib/api/catalog.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ params }) => ({
	tag: keep(`tag ${params.id}`, () => new Resource(() => getTag(params.id)))
});
