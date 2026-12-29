import { expect, test } from 'vitest';
import { recordLabelDates, recordLabelLinks } from './record-label-facts.ts';

test('a label says when it was founded and closed, as far as known', () => {
	const begin_date = { year: 1983, month: 0, day: 0 };
	expect(recordLabelDates({ ended: false })).toEqual([]);
	expect(recordLabelDates({ begin_date, ended: false })).toEqual(['Founded 1983']);
	expect(recordLabelDates({ begin_date, ended: true })).toEqual(['Founded 1983', 'Closed']);
	expect(recordLabelDates({ end_date: { year: 1999, month: 11, day: 0 }, ended: true })).toEqual([
		'Closed November 1999'
	]);
});

test('the official sites come first and logos are left out', () => {
	const link = (type: string) => ({ type, url: `https://example.com/${type}` });
	const links = ['discogs', 'logo', 'official site', 'youtube'].map(link);
	expect(recordLabelLinks(links).map(({ type }) => type)).toEqual([
		'official site',
		'discogs',
		'youtube'
	]);
});
