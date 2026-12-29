import { expect, it, vi } from 'vitest';
import { Eager } from './eager.svelte.ts';
import { Resource } from './resource.svelte.ts';

type On = { on: boolean };

function later() {
	const waiting: { finish: () => void; fail: (error: Error) => void }[] = [];
	const call = vi.fn(
		(_: boolean) => new Promise<void>((finish, reject) => waiting.push({ finish, fail: reject }))
	);
	return { call, waiting };
}

async function start() {
	const server = { on: false };
	const { call, waiting } = later();
	const fetch = vi.fn(async (): Promise<On> => ({ on: server.on }));
	const resource = new Resource<On>(fetch);
	await vi.waitFor(() => expect(resource.value).toBeDefined());
	const shows: [boolean, boolean][] = [];
	const eager = new Eager(resource, {
		fetch,
		next: (saved, { on }) =>
			saved.on === on
				? undefined
				: async () => {
						await call(on);
						server.on = on;
						return { on };
					},
		onshow: ({ on }, settled) => shows.push([on, settled])
	});
	const press = () => eager.change(({ on }) => ({ on: !on }));
	return { server, call, waiting, fetch, resource, eager, press, shows };
}

it('shows a change before it is saved', async () => {
	const { resource, press, waiting, shows, call } = await start();
	press();
	expect(resource.value).toEqual({ on: true });
	expect(shows).toEqual([[true, false]]);
	waiting[0].finish();
	await vi.waitFor(() => expect(shows.at(-1)).toEqual([true, true]));
	expect(call.mock.calls).toEqual([[true]]);
});

it('undoes a failed change and says so until the next one', async () => {
	const { resource, eager, press, waiting, shows } = await start();
	press();
	waiting[0].fail(new Error('secret'));
	await vi.waitFor(() => expect(shows.at(-1)).toEqual([false, true]));
	expect(resource.value).toEqual({ on: false });
	expect(eager.error?.message).toBe('Something went wrong.');
	press();
	expect(eager.error).toBeUndefined();
	expect(resource.value).toEqual({ on: true });
});

it('saves one change at a time and only what is still wanted', async () => {
	const { press, call, waiting, resource, shows, server } = await start();
	press();
	press();
	press();
	press();
	expect(call.mock.calls).toEqual([[true]]);
	waiting[0].finish();
	await vi.waitFor(() => expect(call.mock.calls).toEqual([[true], [false]]));
	waiting[1].finish();
	await vi.waitFor(() => expect(shows.at(-1)).toEqual([false, true]));
	expect(server.on).toBe(false);
	expect(resource.value).toEqual({ on: false });
});

it('does not let an old answer replace a newer change', async () => {
	const { press, call, waiting, resource, fetch, server } = await start();
	let answer = (_: On) => {};
	fetch.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
	press();
	waiting[0].finish();
	await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
	press();
	answer({ on: true });
	await vi.waitFor(() => expect(call.mock.calls).toEqual([[true], [false]]));
	expect(resource.value).toEqual({ on: false });
	waiting[1].finish();
	await vi.waitFor(() => expect(server.on).toBe(false));
	expect(resource.value).toEqual({ on: false });
});

it('keeps a saved change when reading it again fails', async () => {
	const { press, waiting, resource, eager, fetch, shows } = await start();
	fetch.mockRejectedValueOnce(new Error('busy'));
	press();
	waiting[0].finish();
	await vi.waitFor(() => expect(shows.at(-1)).toEqual([true, true]));
	expect(resource.value).toEqual({ on: true });
	expect(eager.error).toBeUndefined();
});
