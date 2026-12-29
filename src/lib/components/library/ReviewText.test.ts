import { render, screen, waitFor } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import ReviewText from './ReviewText.svelte';

it('waits for the Markdown code only when there is text', async () => {
	const { rerender } = render(ReviewText, { markdown: '' });
	expect(screen.queryByText('Loading…')).toBeNull();
	await rerender({ markdown: '**Loud**' });
	expect(screen.getByRole('status')).toHaveTextContent('Loading…');
	await waitFor(() => expect(screen.getByText('Loud').tagName).toBe('STRONG'));
	expect(screen.queryByText('Loading…')).toBeNull();
});

const html = (markdown: string) =>
	render(ReviewText, { markdown }).container.querySelector('div')?.innerHTML.trim();

it('renders Markdown', () => {
	expect(html('A **great** record.\n\n* one\n* two')).toBe(
		'<p>A <strong>great</strong> record.</p>\n<ul>\n<li>one</li>\n<li>two</li>\n</ul>'
	);
	expect(html('[site](https://example.com)')).toBe(
		'<p><a href="https://example.com" target="_blank" rel="nofollow noopener noreferrer">site</a></p>'
	);
	expect(html('# Title')).toBe('<p><strong>Title</strong></p>');
});

it.each([
	'<img src=x onerror=alert(1)>',
	'![cover](https://example.com/a.png)',
	'<script>alert(1)</script>',
	'<svg onload=alert(1)>',
	'<iframe src="https://example.com"></iframe>',
	'<form action="https://example.com"><input></form>',
	'<p style="position:fixed" class="a" id="b" onclick="alert(1)">text</p>',
	'[a](javascript:alert(1))',
	'[a](JaVaScRiPt:alert(1))',
	'[a](data:text/html,x)',
	'[a](/\\example.com)',
	`[a](${'/'.repeat(2)}example.com)`,
	'<a href="&#106;avascript:alert(1)">a</a>',
	'<math><mtext><table><mglyph><style><img src=x onerror=alert(1)>'
])('leaves nothing dangerous of %s', (markdown) => {
	const { container } = render(ReviewText, { markdown });
	expect(
		container.querySelectorAll('img, script, svg, iframe, form, input, style, math')
	).toHaveLength(0);
	expect(container.querySelectorAll('.review-text')).toHaveLength(1);
	for (const element of container.querySelectorAll('.review-text *')) {
		expect(element.getAttributeNames().filter((name) => name !== 'rel')).toEqual([]);
	}
});

it('shows nothing for a review without text', () => {
	expect(html('')).toBeUndefined();
});
