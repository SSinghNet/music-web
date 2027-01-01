import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';
import { hasLongWord, plainText, safeHtml } from './markdown.ts';

function inTime<T>(work: () => T): T {
	return runInNewContext('work()', { work }, { timeout: 10_000 });
}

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

it.each([
	['a wide table', `${'a|'.repeat(1_000)}\n${'-|'.repeat(1_000)}\n${'b\n'.repeat(1_000)}`],
	['open emphasis', '*a_'.repeat(16_000)],
	['open tags', '<em class=a><p>'.repeat(500)],
	['a very long list', '- a\n'.repeat(12_500)],
	['a list inside a list', `${'- '.repeat(20_000)}a`]
])('shows %s as it was written, without a long wait', (_, text) => {
	const shown = document.createElement('div');
	shown.innerHTML = inTime(() => safeHtml(text));
	expect(shown.textContent).toBe(text);
});

it('keeps the lines of a text that it shows as it was written', () => {
	expect(safeHtml(`${'*a_'.repeat(501)}\nb`)).toMatch(/_<br>\nb<\/p>$/);
});

it('keeps the formatting of a long review', () => {
	const part = [
		'## Side A',
		'A **bold**, *quiet* and ~~bad~~ [song](https://a.example/the_song), 3 < 4.',
		'> They said so\n> twice',
		'- one\n  - two\n    1. three',
		'| Song | Score |\n| --- | --- |\n| One | 8 |',
		'Ordinary words about an ordinary album. '.repeat(20).trim()
	].join('\n\n');
	const shown = document.createElement('div');
	shown.innerHTML = inTime(() => safeHtml(Array(20).fill(part).join('\n\n')));
	for (const [tag, times] of Object.entries({
		strong: 40,
		em: 20,
		del: 20,
		a: 20,
		blockquote: 20,
		ul: 40,
		ol: 20
	})) {
		expect(shown.querySelectorAll(tag), tag).toHaveLength(times);
	}
	expect(shown.textContent).not.toContain('|');
});

it('finds a very long word in what is shown', () => {
	const shows = (text: string) => hasLongWord(safeHtml(text));
	expect(shows('a'.repeat(1_001))).toBe(true);
	expect(shows(`[${'a'.repeat(600)}](https://a.example "A title")`.repeat(2))).toBe(true);
	expect(shows('Ordinary words.\n\n- one\n- two\n\n'.repeat(100))).toBe(false);
	expect(shows(`[song](https://a.example/${'a'.repeat(1_001)})`)).toBe(false);
	expect(shows('音楽'.repeat(1_000))).toBe(false);
});
