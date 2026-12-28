import { expect, it, vi } from 'vitest';
import { Resource } from './resource.svelte';

const settled = (state: { loading: boolean }) =>
	vi.waitFor(() => expect(state.loading).toBe(false));

it('loads one value and can try again', async () => {
	const fetch = vi.fn().mockRejectedValueOnce(new Error('secret')).mockResolvedValueOnce('value');
	const resource = new Resource(fetch);
	await settled(resource);
	expect(resource.error?.message).toBe('Something went wrong.');
	await resource.load();
	expect(resource).toMatchObject({ value: 'value', error: undefined });
});
