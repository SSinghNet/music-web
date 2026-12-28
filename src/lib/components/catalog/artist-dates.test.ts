import { expect, it } from 'vitest';
import { artistDates } from './artist-dates.ts';

const begin_date = { year: 1965, month: 0, day: 0 };
const end_date = { year: 2001, month: 0, day: 0 };

it.each([
	['ARTIST_TYPE_PERSON', ['Born 1965', 'Died 2001']],
	['ARTIST_TYPE_GROUP', ['Formed 1965', 'Disbanded 2001']],
	['ARTIST_TYPE_ORCHESTRA', ['Formed 1965', 'Disbanded 2001']],
	['ARTIST_TYPE_CHOIR', ['Formed 1965', 'Disbanded 2001']],
	['ARTIST_TYPE_UNSPECIFIED', ['Born or formed 1965', 'Died or disbanded 2001']]
] as const)('describes the dates of %s', (type, expected) => {
	expect(artistDates({ type, begin_date, end_date })).toEqual(expected);
});

it('leaves out dates that are not known', () => {
	expect(artistDates({ type: 'ARTIST_TYPE_PERSON', begin_date })).toEqual(['Born 1965']);
	expect(artistDates({ type: 'ARTIST_TYPE_PERSON' })).toEqual([]);
});
