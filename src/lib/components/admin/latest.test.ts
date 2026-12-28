import { expect, it, vi } from 'vitest';
import { ApiError } from '#lib/api/errors.ts';
import { Latest } from './latest.svelte.ts';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));

it('ignores a slow answer that arrives after a change', async () => {
	let answer = (_: string) => {};
	const fetch = vi
		.fn()
		.mockResolvedValueOnce('open')
		.mockReturnValueOnce(new Promise<string>((resolve) => (answer = resolve)));
	const item = new Latest<string>(fetch);
	await settled(item);
	const slow = item.load();
	item.set('resolved');
	answer('open');
	await slow;
	expect(item).toMatchObject({ value: 'resolved', loading: false, error: undefined });
});

it('keeps the value when loading it again fails', async () => {
	const fetch = vi
		.fn()
		.mockResolvedValueOnce('value')
		.mockRejectedValueOnce(new ApiError(503, 'busy'))
		.mockResolvedValueOnce('newer');
	const item = new Latest<string>(fetch);
	await settled(item);
	await item.load();
	expect(item).toMatchObject({ value: 'value', loading: false });
	expect(item.error?.message).toBe('busy');
	await item.load();
	expect(item).toMatchObject({ value: 'newer', error: undefined });
});
