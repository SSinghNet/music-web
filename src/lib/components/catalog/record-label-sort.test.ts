import { expect, it } from 'vitest';
import { recordLabelSort, recordLabelSortChoice } from './record-label-sort.ts';

it.each([
	['sort=releases', 'RECORD_LABEL_SORT_MOST_RELEASES'],
	['sort=name', 'RECORD_LABEL_SORT_NAME'],
	['', 'RECORD_LABEL_SORT_NAME'],
	['sort=toString', 'RECORD_LABEL_SORT_NAME']
])('reads "%s" from the address as %s', (query, sort) => {
	expect(recordLabelSort(recordLabelSortChoice(new URLSearchParams(query)))).toBe(sort);
});
