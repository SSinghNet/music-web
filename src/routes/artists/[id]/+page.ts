import { listArtistReleases } from '#lib/api/catalog.ts';
import { releaseChoices, releaseFilters } from '#lib/filters.ts';
import { keep } from '#lib/state/kept.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	const choices = releaseChoices(url.searchParams);
	const filters = releaseFilters(choices);
	return {
		choices,
		releases: keep(
			`artist releases ${params.id} ${JSON.stringify(choices)}`,
			() => new Pager((token) => listArtistReleases(params.id, filters, token))
		)
	};
};
