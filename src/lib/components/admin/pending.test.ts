import { expect, it } from 'vitest';
import type { PendingItem } from '#lib/api/admin-pending.ts';
import { needsScore, pendingChoices, pendingFilters } from './pending.ts';

const read = (query: string) => pendingChoices(new URLSearchParams(query));

it('reads every filter from the address', () => {
	const choices = read(
		'q=+winter+&kind=unmatched&kind=cover&status=escalated&source=nme&source=stereogum&from=2026-12-01&to=2026-12-27'
	);
	expect(pendingFilters(choices)).toEqual({
		q: 'winter',
		kinds: ['PENDING_KIND_UNMATCHED_RELEASE', 'PENDING_KIND_MISSING_COVER'],
		statuses: ['PENDING_STATUS_ESCALATED'],
		sources: ['nme', 'stereogum'],
		from: { year: 2026, month: 12, day: 1 },
		to: { year: 2026, month: 12, day: 27 }
	});
});

it('leaves out what the API would refuse', () => {
	expect(read('kind=toString&status=open&source=&from=2026-02-30&to=yesterday')).toEqual({
		query: '',
		kinds: [],
		statuses: [],
		sources: [],
		from: '',
		to: ''
	});
});

it('asks for a score only when an old review has none', () => {
	const item = (review: string, score?: number) =>
		({
			kind: 'PENDING_KIND_UNMATCHED_RELEASE',
			original: { review_markdown: review, score }
		}) as PendingItem;
	expect(needsScore(item('Good'))).toBe(true);
	expect(needsScore(item('Good', 0))).toBe(false);
	expect(needsScore(item(''))).toBe(false);
	expect(needsScore({ kind: 'PENDING_KIND_REVIEW_WITHOUT_SCORE' } as PendingItem)).toBe(true);
});
