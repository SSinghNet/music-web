import { expect, it } from 'vitest';
import { sourceColor } from './source-color.ts';

it('uses the color of the source, or the shared one when it has none', () => {
	expect(sourceColor('The Needle Drop')).toBe(
		'var(--source-the-needle-drop-background, var(--source-other-background))'
	);
});
