import { getNewMusicFilters } from '#lib/api/catalog.ts';
import { keep } from '#lib/state/kept.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = () => ({
	offered: keep('new music filters', () => new Resource(getNewMusicFilters))
});
