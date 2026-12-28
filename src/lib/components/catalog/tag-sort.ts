import type { TagSort } from '#lib/api/library.ts';

const sorts: Record<string, { api: TagSort; label: string }> = {
	name: { api: 'TAG_SORT_NAME', label: 'Name' },
	releases: { api: 'TAG_SORT_MOST_RELEASES', label: 'Most releases' }
};

export const tagSortOptions = Object.entries(sorts).map(([value, { label }]) => ({ value, label }));

export function tagSortChoice(params: URLSearchParams): string {
	const sort = params.get('sort') ?? '';
	return Object.hasOwn(sorts, sort) ? sort : 'name';
}

export function tagSort(choice: string): TagSort {
	return sorts[choice].api;
}
