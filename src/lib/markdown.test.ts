import { expect, it } from 'vitest';
import { safeHtml } from './markdown.ts';

it('shows text that is nested too deeply as it was written', () => {
	const text = `${'>'.repeat(49_000)} <b>a</b> &amp;`;
	const shown = document.createElement('div');
	shown.innerHTML = safeHtml(text);
	expect(shown.textContent).toBe(text);
});
