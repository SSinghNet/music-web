import { expect, it } from 'vitest';
import { plainText, safeHtml } from './markdown.ts';

it('shows text that is nested too deeply as it was written', () => {
	const text = `${'>'.repeat(49_000)} <b>a</b> &amp;`;
	const shown = document.createElement('div');
	shown.innerHTML = safeHtml(text);
	expect(shown.textContent).toBe(text);
});

it('reads as plain text without markup', () => {
	expect(plainText('# Loud\n\nA **good** [song](https://a.example)\n\n- one\n- two')).toBe(
		'Loud A good song one two'
	);
	expect(plainText('<img src=x onerror=alert(1)>a &amp; b')).toBe('a & b');
	expect(plainText('')).toBe('');
});
