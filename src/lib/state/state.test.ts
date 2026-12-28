import { expect, it, vi } from 'vitest';
import { ApiError } from '#lib/api/client.ts';
import { Pager } from './pager.svelte';
import { Resource } from './resource.svelte';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));
const rows = (...ids: string[]) => ids.map((id) => ({ id }));

it('loads pages until there are no more', async () => {
	const fetchPage = vi
		.fn()
		.mockResolvedValueOnce({ items: rows('a', 'b'), next: 'token', total: 3 })
		.mockResolvedValueOnce({ items: rows('c'), next: '', total: 3 });
	const pager = new Pager(fetchPage);
	await settled(pager);
	expect(pager).toMatchObject({ items: rows('a', 'b'), total: 3, hasMore: true });
	await pager.load();
	expect(pager).toMatchObject({ items: rows('a', 'b', 'c'), hasMore: false });
	await pager.load();
	expect(fetchPage.mock.calls).toEqual([[''], ['token']]);
});

it('leaves out rows that moved to a later page', async () => {
	const fetchPage = vi
		.fn()
		.mockResolvedValueOnce({ items: rows('a', 'b'), next: 'token', total: 3 })
		.mockResolvedValueOnce({ items: rows('b', 'c'), next: '', total: 4 });
	const pager = new Pager(fetchPage);
	await settled(pager);
	await pager.load();
	expect(pager.items).toEqual(rows('a', 'b', 'c'));
});

it('keeps loaded rows when the next page fails, and can try again', async () => {
	const fetchPage = vi
		.fn()
		.mockResolvedValueOnce({ items: rows('a'), next: 'token', total: 2 })
		.mockRejectedValueOnce(new ApiError(503, 'busy'))
		.mockResolvedValueOnce({ items: rows('b'), next: '', total: 2 });
	const pager = new Pager(fetchPage);
	await settled(pager);
	await pager.load();
	expect(pager.items).toEqual(rows('a'));
	expect(pager.error?.message).toBe('busy');
	await pager.load();
	expect(pager.items).toEqual(rows('a', 'b'));
	expect(pager.error).toBeUndefined();
});

it('asks for a page only once at a time', async () => {
	const fetchPage = vi.fn().mockResolvedValue({ items: rows('a'), next: 'token', total: 9 });
	const pager = new Pager(fetchPage);
	void pager.load();
	await settled(pager);
	expect(fetchPage).toHaveBeenCalledTimes(1);
});

it('loads one value and can try again', async () => {
	const fetch = vi.fn().mockRejectedValueOnce(new Error('secret')).mockResolvedValueOnce('value');
	const resource = new Resource(fetch);
	await settled(resource);
	expect(resource.error?.message).toBe('Something went wrong.');
	await resource.load();
	expect(resource).toMatchObject({ value: 'value', error: undefined });
});
