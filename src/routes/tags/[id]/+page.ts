import { getTag, listTagReleases } from '#lib/api/catalog.ts';
import { releaseChoices, releaseFilters } from '#lib/filters.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const choices = releaseChoices(url.searchParams);
	const filters = releaseFilters(choices);
	return {
		choices,
		tag: new Resource(() => getTag(params.id)),
		releases: new Pager((token) => listTagReleases(params.id, filters, token))
	};
};
