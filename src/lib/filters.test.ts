import { expect, it } from 'vitest';
import {
	newMusicChoices,
	newMusicFilters,
	releaseChoices,
	releaseFilters,
	withChosen,
	countChosen
} from './filters';

it('reads release filters from the address', () => {
	const choices = releaseChoices(
		new URLSearchParams('type=album&type=ep&sort=score&from=1990&to=1999')
	);
	expect(releaseFilters(choices)).toEqual({
		types: ['RELEASE_TYPE_ALBUM', 'RELEASE_TYPE_EP'],
		sort: 'RELEASE_SORT_HIGHEST_SCORE',
		fromYear: 1990,
		toYear: 1999
	});
});

it('ignores filters it does not know', () => {
	const choices = releaseChoices(
		new URLSearchParams('type=toString&type=album&type=album&sort=constructor&from=abc&to=0')
	);
	expect(choices).toEqual({ types: ['album'], sort: 'newest', from: '', to: '' });
	expect(releaseFilters(choices)).toEqual({
		types: ['RELEASE_TYPE_ALBUM'],
		sort: 'RELEASE_SORT_NEWEST',
		fromYear: undefined,
		toYear: undefined
	});
});

it('reads new music filters from the address', () => {
	const choices = newMusicChoices(
		new URLSearchParams('source=NPR&source=&label=Best+New+Track&type=track')
	);
	expect(newMusicFilters(choices)).toEqual({
		types: ['RELEASE_TYPE_TRACK'],
		sources: ['NPR'],
		labels: ['Best New Track']
	});
});

it('keeps a chosen value that is no longer offered', () => {
	expect(withChosen(['NPR'], ['XXL', 'NPR'])).toEqual([
		{ value: 'NPR', label: 'NPR' },
		{ value: 'XXL', label: 'XXL' }
	]);
});

it('counts the chosen filters', () => {
	expect(countChosen(['album', 'ep'], '', '1990')).toBe(3);
	expect(countChosen([], '')).toBe(0);
});
