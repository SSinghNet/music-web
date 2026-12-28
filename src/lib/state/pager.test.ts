import { expect, it, vi } from 'vitest';
import type { Page } from '#lib/api/catalog.ts';
import { ApiError } from '#lib/api/errors.ts';
import { byToken, Pager } from './pager.svelte';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));

function server(count: number) {
	const rows = Array.from({ length: count }, (_, index) => ({ id: `row-${index + 1}` }));
	const fetchPage = vi.fn(async (page: number) => {
		const end = page * 25;
		return {
			items: rows.slice(end - 25, end),
			next: end < rows.length ? String(end) : '',
			total: rows.length
		};
	});
	return { rows, fetchPage };
}

async function open(count: number) {
	const { rows, fetchPage } = server(count);
	const pager = new Pager(fetchPage);
	await settled(pager);
	return { rows, fetchPage, pager };
}

it('shows one page at a time, forward and back', async () => {
	const { rows, pager } = await open(60);
	expect(pager).toMatchObject({ page: 1, pages: 3, start: 0, total: 60, hasMore: true });
	expect(pager.items).toEqual(rows.slice(0, 25));
	await pager.show(2);
	await pager.show(3);
	expect(pager).toMatchObject({ page: 3, pages: 3, start: 50, hasMore: false });
	expect(pager.items).toEqual(rows.slice(50));
	await pager.show(1);
	expect(pager).toMatchObject({ page: 1, start: 0 });
	expect(pager.items).toEqual(rows.slice(0, 25));
});

it('goes straight to any page', async () => {
	const { rows, fetchPage, pager } = await open(110);
	await pager.show(5);
	expect(pager).toMatchObject({ page: 5, pages: 5, start: 100, hasMore: false });
	expect(pager.items).toEqual(rows.slice(100));
	await pager.show(3);
	expect(pager).toMatchObject({ page: 3, pages: 5, start: 50, items: rows.slice(50, 75) });
	expect(fetchPage.mock.calls).toEqual([[1], [5], [3]]);
});

it('does not go to a page that does not exist', async () => {
	const { fetchPage, pager } = await open(60);
	await pager.show(4);
	await pager.show(0);
	expect(pager.page).toBe(1);
	expect(fetchPage).toHaveBeenCalledTimes(1);
});

it('goes to the new last page when many rows are gone', async () => {
	const { rows, fetchPage, pager } = await open(130);
	rows.splice(30);
	await pager.show(6);
	expect(pager).toMatchObject({ page: 2, pages: 2, start: 25, items: rows.slice(25) });
	expect(fetchPage.mock.calls).toEqual([[1], [6], [2]]);
});

it('turns pages one at a time where the server gives only tokens', async () => {
	const answers: Record<string, { items: { id: string }[]; next: string }> = {
		'': { items: [{ id: 'a' }], next: 'second' },
		second: { items: [{ id: 'b' }], next: 'third' },
		third: { items: [{ id: 'c' }], next: '' }
	};
	const fetchPage = vi.fn(async (token: string) => ({ ...answers[token], total: 0 }));
	const pager = new Pager(byToken(fetchPage));
	await settled(pager);
	await pager.show(3);
	expect(pager.page).toBe(1);
	await pager.show(2);
	await pager.show(3);
	expect(pager).toMatchObject({ page: 3, hasMore: false, items: [{ id: 'c' }] });
	await pager.show(1);
	await pager.show(2);
	expect(fetchPage.mock.calls.flat()).toEqual(['', 'second', 'third', '', 'second']);
});

it('asks for a page only once at a time', async () => {
	const { fetchPage, pager } = await open(60);
	await Promise.all([pager.show(2), pager.show(2)]);
	expect(fetchPage).toHaveBeenCalledTimes(2);
});

it('keeps the page when the next one fails, and can try again', async () => {
	const { rows, fetchPage, pager } = await open(60);
	fetchPage.mockRejectedValueOnce(new ApiError(503, 'busy'));
	await pager.show(2);
	expect(pager).toMatchObject({ page: 1, items: rows.slice(0, 25) });
	expect(pager.error?.message).toBe('busy');
	await pager.retry();
	expect(pager).toMatchObject({ page: 2, items: rows.slice(25, 50), error: undefined });
});

it('steps back when the token of the wanted page is gone', async () => {
	const all = { items: [{ id: 'a' }], next: 'second', total: 0 };
	const none = { items: [], next: '', total: 0 };
	const fetchPage = vi
		.fn<(token: string) => Promise<Page<{ id: string }>>>()
		.mockResolvedValueOnce(all)
		.mockResolvedValueOnce({ ...all, next: 'third' })
		.mockResolvedValueOnce(none)
		.mockResolvedValueOnce(none)
		.mockRejectedValueOnce(new ApiError(503, 'busy'))
		.mockResolvedValue({ ...all, next: '' });
	const pager = new Pager(byToken(fetchPage));
	await settled(pager);
	await pager.show(2);
	await pager.show(3);
	expect(pager.error?.message).toBe('busy');
	await pager.retry();
	expect(pager).toMatchObject({ page: 2, items: all.items, hasMore: false, error: undefined });
	expect(fetchPage.mock.calls.flat()).not.toContain(undefined);
});

it('reloads the page it is on', async () => {
	const { rows, pager } = await open(60);
	await pager.show(2);
	rows.splice(30, 1);
	await pager.reload();
	expect(pager).toMatchObject({ page: 2, total: 59, items: rows.slice(25, 50) });
	await pager.show(3);
	expect(pager.items).toEqual(rows.slice(50));
});

it('goes back a page when the last one is empty after a reload', async () => {
	const { rows, pager } = await open(26);
	await pager.show(2);
	rows.pop();
	await pager.reload();
	expect(pager).toMatchObject({ page: 1, pages: 1, hasMore: false, items: rows });
});

it('waits for a page that is still loading', async () => {
	const { rows, pager } = await open(60);
	const loading = pager.show(2);
	rows.shift();
	await Promise.all([loading, pager.reload(), pager.reload()]);
	expect(pager).toMatchObject({ page: 2, items: rows.slice(25, 50), loading: false });
});

it('shows nothing after a failed reload, and can try the same page again', async () => {
	const { rows, fetchPage, pager } = await open(60);
	await pager.show(2);
	fetchPage.mockRejectedValueOnce(new ApiError(503, 'busy'));
	await pager.reload();
	expect(pager).toMatchObject({ items: [], started: false });
	await pager.retry();
	expect(pager).toMatchObject({ page: 2, items: rows.slice(25, 50) });
});
