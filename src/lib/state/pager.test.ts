import { expect, it, vi } from 'vitest';
import { ApiError } from '#lib/api/errors.ts';
import { Pager } from './pager.svelte';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));

function server(count: number) {
	const rows = Array.from({ length: count }, (_, index) => ({ id: `row-${index + 1}` }));
	const fetchPage = vi.fn(async (token: string) => {
		const end = Number(token) + 25;
		return {
			items: rows.slice(Number(token), end),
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

it('does not go to a page it has no token for', async () => {
	const { fetchPage, pager } = await open(60);
	await pager.show(3);
	await pager.show(0);
	expect(pager.page).toBe(1);
	expect(fetchPage).toHaveBeenCalledTimes(1);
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
