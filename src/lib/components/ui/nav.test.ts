import { expect, it } from 'vitest';
import { placeIn } from './nav.ts';

it.each([
	['/tags', true],
	['/tags/tag-1', 'section'],
	['/tagsets', false],
	['/', false]
])('places %s in the tags', (path, place) => {
	expect(placeIn(path, '/tags')).toBe(place);
});
