import { tagSortChoice } from '#lib/components/catalog/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
	query: url.searchParams.get('q')?.trim() ?? '',
	sort: tagSortChoice(url.searchParams)
});
