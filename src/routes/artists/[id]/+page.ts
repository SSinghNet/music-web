import { getArtist, listArtistReleases } from '#lib/api/catalog.ts';
import { releaseChoices, releaseFilters } from '#lib/filters.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import { Resource } from '#lib/state/resource.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const choices = releaseChoices(url.searchParams);
	const filters = releaseFilters(choices);
	return {
		choices,
		artist: new Resource(() => getArtist(params.id)),
		releases: new Pager((token) => listArtistReleases(params.id, filters, token))
	};
};
