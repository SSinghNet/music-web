import { listReleases } from '#lib/api/catalog.ts';
import { releaseChoices, releaseFilters } from '#lib/filters.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const choices = releaseChoices(url.searchParams);
	const filters = releaseFilters(choices);
	return { choices, releases: new Pager((token) => listReleases(filters, token)) };
};
