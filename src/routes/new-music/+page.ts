import { getNewMusicFilters, listNewMusic } from '#lib/api/catalog.ts';
import { newMusicChoices, newMusicFilters } from '#lib/filters.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const choices = newMusicChoices(url.searchParams);
	const filters = newMusicFilters(choices);
	return {
		choices,
		offered: new Resource(getNewMusicFilters),
		items: new Pager((token) => listNewMusic(filters, token))
	};
};
