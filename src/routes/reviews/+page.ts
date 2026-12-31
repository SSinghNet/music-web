import { listRecentReviews } from '#lib/api/library.ts';
import { keep } from '#lib/state/kept.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	reviews: keep('recent reviews', () => new Pager(listRecentReviews))
});
