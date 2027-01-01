import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import type { ReleaseSummary } from '#lib/api/catalog.ts';
import { getReview, type Review } from '#lib/api/library.ts';
import ReleaseDetails from './ReleaseDetails.svelte';
import ReviewEditor from './ReviewEditor.svelte';

vi.mock('#lib/api/library.ts', () => ({
	getReview: vi.fn(),
	getReleaseState: vi.fn(),
	putReview: vi.fn(),
	deleteReview: vi.fn()
}));

const release: ReleaseSummary = {
	id: 'release-1',
	title: 'Winter',
	artist_credits: [],
	type: 'RELEASE_TYPE_ALBUM',
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	small_cover_url: '',
	tags: []
};
const user = { id: 'user-2', username: 'bob', display_name: 'Bob', picture_url: '' };
const cut: Review = {
	id: 'review-1',
	user,
	score: 60,
	text_markdown: 'The start',
	text_cut: true
};
const full: Review = { ...cut, text_markdown: 'The start and the end', text_cut: false };

beforeEach(() => void vi.mocked(getReview).mockReset());

it('loads the rest of a cut review for its details', async () => {
	vi.mocked(getReview).mockResolvedValue(full);
	render(ReleaseDetails, { release, review: cut });
	expect(screen.queryByText('The start')).toBeNull();
	expect(await screen.findByText('The start and the end')).toBeVisible();
	expect(screen.getByRole('link', { name: 'Open review' })).toHaveAttribute(
		'href',
		'/reviews/review-1'
	);
	expect(getReview).toHaveBeenCalledExactlyOnceWith('review-1');
});

it('offers to try again when the rest does not arrive', async () => {
	vi.mocked(getReview).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(full);
	render(ReleaseDetails, { release, review: cut });
	expect(await screen.findByRole('alert')).toBeVisible();
	expect(screen.queryByText('The start')).toBeNull();
	await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
	expect(await screen.findByText('The start and the end')).toBeVisible();
});

it.each([
	['a full review', full],
	['a review from an older server', { ...full, text_cut: undefined } as unknown as Review]
])('shows %s without loading it again', async (_, review) => {
	render(ReleaseDetails, { release, review });
	expect(await screen.findByText('The start and the end')).toBeVisible();
	expect(getReview).not.toHaveBeenCalled();
});

it('does not edit a review whose text is cut', async () => {
	render(ReviewEditor, { releaseId: 'release-1', review: cut, onchange: vi.fn() });
	expect(screen.getByRole('alert')).toBeVisible();
	expect(screen.queryByRole('button', { name: 'Save review' })).toBeNull();
	expect(screen.getByRole('link', { name: 'Open review' })).toHaveAttribute(
		'href',
		'/reviews/review-1'
	);
});
