import type { RecordLabelSort } from '#lib/api/catalog.ts';

const sorts: Record<string, { api: RecordLabelSort; label: string }> = {
	name: { api: 'RECORD_LABEL_SORT_NAME', label: 'Name' },
	releases: { api: 'RECORD_LABEL_SORT_MOST_RELEASES', label: 'Most releases' }
};

export const recordLabelSortOptions = Object.entries(sorts).map(([value, { label }]) => ({
	value,
	label
}));

export function recordLabelSortChoice(params: URLSearchParams): string {
	const sort = params.get('sort') ?? '';
	return Object.hasOwn(sorts, sort) ? sort : 'name';
}

export function recordLabelSort(choice: string): RecordLabelSort {
	return sorts[choice].api;
}
