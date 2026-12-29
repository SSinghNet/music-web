import { expect, it } from 'vitest';
import { smallCover, smallCovers } from './covers.ts';

it('uses the small cover of a release', () => {
	const release = { cover_url: '/full.jpg', small_cover_url: '/small.jpg' };
	expect(smallCover(release)).toBe('/small.jpg');
});

it.each([{ cover_url: '/full.jpg' }, { cover_url: '/full.jpg', small_cover_url: '' }])(
	'uses the full cover for %j',
	(release) => {
		expect(smallCover(release)).toBe('/full.jpg');
	}
);

it('has no small cover without a cover', () => {
	expect(smallCover({ cover_url: '', small_cover_url: '' })).toBe('');
});

it.each([
	[undefined, ['/a.jpg', '/b.jpg']],
	[[], ['/a.jpg', '/b.jpg']],
	[
		['', '/b-small.jpg'],
		['/a.jpg', '/b-small.jpg']
	]
])('fills the small covers %j of a list with full ones', (small_cover_urls, expected) => {
	expect(smallCovers({ cover_urls: ['/a.jpg', '/b.jpg'], small_cover_urls })).toEqual(expected);
});
