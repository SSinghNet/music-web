import { expect, it } from 'vitest';
import { chartChoices } from './charts.ts';

it('reads the chart choices from the address', () => {
	expect(chartChoices(new URLSearchParams('kind=track&year=1997'))).toEqual({
		kind: 'track',
		year: '1997'
	});
});

it('ignores choices that are not valid', () => {
	for (const query of ['', 'kind=toString&year=0', 'kind=ep&year=20267', 'year=-1']) {
		expect(chartChoices(new URLSearchParams(query))).toEqual({ kind: 'album', year: '' });
	}
});
