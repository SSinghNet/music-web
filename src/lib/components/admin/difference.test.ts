import { expect, it } from 'vitest';
import { describeDifference } from './difference.ts';

it('describes values in words', () => {
	expect(describeDifference('release_date', null, { year: 1997, month: 5, day: 0 })).toEqual({
		stored: 'Nothing',
		current: 'May 1997'
	});
	expect(describeDifference('tags', [], ['rock', 'pop'])).toEqual({
		stored: 'Nothing',
		current: 'rock, pop'
	});
	expect(describeDifference('type', 'RELEASE_TYPE_ALBUM', 'RELEASE_TYPE_EP')).toEqual({
		stored: 'Album',
		current: 'EP'
	});
});

it('shows the raw values when their words are the same', () => {
	const credit = (id: string) => [{ artist_id: id, name: 'Ann', join_phrase: '' }];
	const { stored, current } = describeDifference('artist_credits', credit('one'), credit('two'));
	expect(stored).toContain('"one"');
	expect(current).toContain('"two"');
});

it('does not fail on values it does not know', () => {
	expect(describeDifference('media', 5, { a: 1 }).stored).toBe('5');
	expect(describeDifference('new_field', 1, 2)).toEqual({ stored: '1', current: '2' });
});
