import { expect, it, vi } from 'vitest';
import { ApiError } from '#lib/api/errors.ts';
import { ReloadablePager } from './reloadable-pager.svelte.ts';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));

function server(count: number) {
	const rows = Array.from({ length: count }, (_, index) => ({ id: `row-${index + 1}` }));
	const fetchPage = vi.fn(async (token: string, size = 25) => {
		const end = Number(token) + size;
		return {
			items: rows.slice(Number(token), end),
			next: end < rows.length ? String(end) : '',
			total: rows.length
		};
	});
	return { rows, fetchPage };
}

it('leaves no gap in the next page after a row is removed', async () => {
	const { rows, fetchPage } = server(60);
	const pager = new ReloadablePager(fetchPage);
	await settled(pager);
	rows.splice(3, 1);
	await pager.reload();
	expect(pager.items).toEqual(rows.slice(0, 25));
	await pager.load();
	await pager.load();
	expect(pager.items).toEqual(rows);
	expect(pager).toMatchObject({ total: 59, hasMore: false });
});

it('keeps every loaded page when a row moves', async () => {
	const { rows, fetchPage } = server(200);
	const pager = new ReloadablePager(fetchPage);
	await settled(pager);
	for (let page = 1; page < 6; page++) await pager.load();
	rows.push(...rows.splice(0, 1));
	await pager.reload();
	expect(pager.items).toEqual(rows.slice(0, 150));
	expect(fetchPage.mock.calls.slice(-2)).toEqual([
		['', 100],
		['100', 50]
	]);
});

it('waits for a page that is still loading', async () => {
	const { rows, fetchPage } = server(60);
	const pager = new ReloadablePager(fetchPage);
	await settled(pager);
	const loading = pager.load();
	rows.shift();
	const reloads = [pager.reload(), pager.reload()];
	await Promise.all([loading, ...reloads]);
	expect(pager.items).toEqual(rows.slice(0, 50));
	expect(pager.loading).toBe(false);
});

it('starts again from the first page after a failed reload', async () => {
	const { rows, fetchPage } = server(60);
	const pager = new ReloadablePager(fetchPage);
	await settled(pager);
	await pager.load();
	fetchPage.mockRejectedValueOnce(new ApiError(503, 'busy'));
	await pager.reload();
	expect(pager).toMatchObject({ items: [], started: false });
	expect(pager.error?.message).toBe('busy');
	await pager.load();
	expect(pager.items).toEqual(rows.slice(0, 25));
});
