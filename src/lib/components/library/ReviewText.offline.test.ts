import { render, screen, waitFor } from '@testing-library/svelte';
import { expect, it, vi } from 'vitest';
import type { Review } from '#lib/api/library.ts';
import ReviewEntry from './ReviewEntry.svelte';
import ReviewText from './ReviewText.svelte';

vi.mock('#lib/markdown.ts', () => {
	throw new Error('offline');
});

const text = '**Loud** <img src=x>';

it('shows the text as it was written when the Markdown code does not arrive', async () => {
	const { container } = render(ReviewText, { markdown: text });
	await waitFor(() => expect(container).toHaveTextContent(text));
	expect(container.querySelector('img')).toBeNull();

	const review: Review = { id: 'review-1', score: 60, text_markdown: text, text_cut: false };
	render(ReviewEntry, { review });
	expect(screen.getByRole('article')).toHaveTextContent(text);
	expect(screen.getByRole('link', { name: 'Read review' })).toBeVisible();
});
