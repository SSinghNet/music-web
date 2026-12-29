import { render, screen, waitFor } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import type { NewMusicItem, Page } from '#lib/api/catalog.ts';
import { ApiError } from '#lib/api/errors.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import NewMusicGroups from './NewMusicGroups.svelte';

const page = (count: number): Page<NewMusicItem> => ({
	items: Array.from({ length: count }, (_, n) => ({
		id: `item-${n}`,
		source: 'NPR',
		link: 'https://example.com',
		special_label: ''
	})),
	next: '',
	total: count
});

function group(name: string) {
	let answer = (_: Page<NewMusicItem>) => {};
	let fail = (_: Error) => {};
	const pager = new Pager<NewMusicItem>(
		() => new Promise((resolve, reject) => ([answer, fail] = [resolve, reject]))
	);
	return {
		name,
		pager,
		answer: (count: number) => answer(page(count)),
		fail: () => fail(new ApiError(503, 'Busy.'))
	};
}

const names = () => screen.queryAllByRole('heading', { level: 2 }).map((it) => it.textContent);

it('shows a group only when the groups above it are there', async () => {
	const [albums, eps, singles] = ['Albums', 'EPs', 'Singles'].map(group);
	render(NewMusicGroups, { groups: [albums, eps, singles] });
	singles.answer(1);
	await waitFor(() => expect(singles.pager.started).toBe(true));
	expect(names()).toEqual([]);
	expect(screen.getByText('Loading…')).toBeVisible();
	albums.answer(1);
	await waitFor(() => expect(names()).toEqual(['Albums']));
	eps.answer(0);
	await waitFor(() => expect(names()).toEqual(['Albums', 'Singles']));
	expect(screen.queryByText('Loading…')).toBeNull();
});

it('keeps every group while a failed one is tried again', async () => {
	const [albums, eps] = ['Albums', 'EPs'].map(group);
	render(NewMusicGroups, { groups: [albums, eps] });
	albums.fail();
	eps.answer(1);
	await waitFor(() => expect(names()).toEqual(['Albums', 'EPs']));
	expect(screen.getByRole('alert')).toHaveTextContent('Busy.');
	void albums.pager.retry();
	await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
	expect(names()).toEqual(['Albums', 'EPs']);
	albums.answer(0);
	await waitFor(() => expect(names()).toEqual(['EPs']));
});

it('says so when nothing is found', async () => {
	const albums = group('Albums');
	render(NewMusicGroups, { groups: [albums] });
	expect(screen.queryByText('Nothing found.')).toBeNull();
	albums.answer(0);
	expect(await screen.findByText('Nothing found.')).toBeVisible();
});
