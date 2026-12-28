import { expect, it, vi } from 'vitest';
import { dismissPendingItems } from './admin-pending.ts';
import { client } from './client.ts';

it('dismisses at most 100 items in one call', async () => {
	const sent: string[][] = [];
	const answer = async (_: string, { body }: { body: { ids: string[] } }) => {
		sent.push(body.ids);
		return { data: { dismissed_count: body.ids.length }, response: new Response() };
	};
	vi.spyOn(client, 'POST').mockImplementation(answer as never);
	const ids = Array.from({ length: 230 }, (_, index) => `pending-${index}`);
	expect(await dismissPendingItems(ids)).toBe(230);
	expect(sent.map((some) => some.length)).toEqual([100, 100, 30]);
	expect(sent.flat()).toEqual(ids);
});
