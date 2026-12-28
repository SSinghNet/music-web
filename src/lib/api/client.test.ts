import { expect, it } from 'vitest';
import { read } from './client';

const answer = (status: number, data?: object) =>
	Promise.resolve({ data, response: new Response(null, { status }) });

it('returns the data of a good answer', async () => {
	await expect(read(answer(200, { id: 'x' }))).resolves.toEqual({ id: 'x' });
});

it.each([
	[400, 'This address or filter is not valid.'],
	[404, 'Not found.'],
	[503, 'The server could not answer. Try again in a moment.']
])('explains status %i', async (status, message) => {
	await expect(read(answer(status))).rejects.toMatchObject({ status, message });
});

it('explains an unreachable server', async () => {
	await expect(read(Promise.reject(new TypeError('fetch failed')))).rejects.toMatchObject({
		status: 0,
		message: 'The server could not be reached.'
	});
});

it('rejects an answer that is not data', async () => {
	await expect(read(answer(200))).rejects.toMatchObject({ status: 200 });
});
