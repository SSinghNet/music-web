import { describe, expect, it } from 'vitest';
import { formatDate, formatDay, formatDuration, formatNumber } from './format';

describe('formatDate', () => {
	it.each([
		[{ year: 1997, month: 5, day: 21 }, 'May 21, 1997'],
		[{ year: 1997, month: 5, day: 0 }, 'May 1997'],
		[{ year: 1997, month: 0, day: 0 }, '1997'],
		[{ year: 0, month: 0, day: 0 }, ''],
		[undefined, '']
	])('shows only the known parts of %o', (date, text) => {
		expect(formatDate(date)).toBe(text);
	});

	it('shortens the month', () => {
		expect(formatDate({ year: 2026, month: 12, day: 21 }, 'short')).toBe('Dec 21, 2026');
	});
});

it('shows a timestamp as a UTC day', () => {
	expect(formatDay('2026-12-11T00:00:00Z')).toBe('December 11, 2026');
	expect(formatDay(undefined)).toBe('');
});

it.each([
	['238.506s', '3:59'],
	['59.7s', '1:00'],
	['3600s', '1:00:00'],
	['0s', ''],
	[undefined, '']
])('shows the length %s as "%s"', (duration, text) => {
	expect(formatDuration(duration)).toBe(text);
});

it('groups digits and keeps one decimal', () => {
	expect(formatNumber('1234567')).toBe('1,234,567');
	expect(formatNumber(82.46)).toBe('82.5');
});
