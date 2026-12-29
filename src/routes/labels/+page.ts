import { listRecordLabels } from '#lib/api/catalog.ts';
import { recordLabelSort, recordLabelSortChoice } from '#lib/components/catalog/index.ts';
import { keep } from '#lib/state/kept.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const sort = recordLabelSortChoice(url.searchParams);
	return {
		sort,
		labels: keep(
			`labels ${sort}`,
			() => new Pager((page) => listRecordLabels(recordLabelSort(sort), page))
		)
	};
};
