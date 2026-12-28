import { expect, it } from 'vitest';
import { tagSort, tagSortChoice } from './tag-sort.ts';

it.each([
	['sort=releases', 'TAG_SORT_MOST_RELEASES'],
	['sort=name', 'TAG_SORT_NAME'],
	['', 'TAG_SORT_NAME'],
	['sort=toString', 'TAG_SORT_NAME']
])('reads "%s" from the address as %s', (query, sort) => {
	expect(tagSort(tagSortChoice(new URLSearchParams(query)))).toBe(sort);
});
