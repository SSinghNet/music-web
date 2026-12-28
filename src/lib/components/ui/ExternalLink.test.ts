import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { expect, test } from 'vitest';
import { ExternalLink } from './index.ts';

const children = createRawSnippet(() => ({ render: () => '<span>Spotify</span>' }));

test.each(['https://example.com/a', 'http://example.com/a'])('links to %s', (href) => {
	render(ExternalLink, { href, children });
	const link = screen.getByRole('link', { name: 'Spotify' });
	expect(link.getAttribute('href')).toBe(href);
	expect(link.getAttribute('target')).toBe('_blank');
	expect(link.getAttribute('rel')).toBe('noreferrer noopener');
});

test.each([
	'javascript:alert(1)',
	' JavaScript:alert(1)',
	'java\nscript:alert(1)',
	'data:text/html,hello',
	'//example.com',
	'/albums',
	'not a url',
	''
])('renders only the text for %j', (href) => {
	const { container } = render(ExternalLink, { href, children });
	expect(container.querySelector('a')).toBeNull();
	expect(screen.getByText('Spotify')).toBeTruthy();
});
