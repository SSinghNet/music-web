import { expect, it } from 'vitest';
import { statisticsYear } from './statistics.ts';

it.each([
	['year=2024', 2024],
	['', undefined],
	['year=all', undefined],
	['year=0999', undefined],
	['year=20245', undefined]
])('reads the year from "%s"', (query, year) =>
	expect(statisticsYear(new URLSearchParams(query))).toBe(year)
);
