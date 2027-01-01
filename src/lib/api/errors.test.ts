import { expect, it } from 'vitest';
import { errorFor } from './errors.ts';

it.each([
	[400, { code: 9, message: 'nothing was moved' }, 'Nothing was moved.'],
	[400, { code: 3, message: 'bad page_token' }, 'This address or filter is not valid.'],
	[
		429,
		{ code: 8, message: 'too many requests at once, try again in a moment' },
		'Too many requests at once, try again in a moment.'
	],
	[429, undefined, 'Too many attempts. Try again later.'],
	[409, { code: 6, message: 'this name is taken' }, 'This name is taken.'],
	[
		500,
		{ code: 13, message: 'secret detail' },
		'The server could not answer. Try again in a moment.'
	],
	[
		500,
		{ code: 13, message: 'internal error JQSRRKE4' },
		'The server could not answer. Try again in a moment. (JQSRRKE4)'
	],
	[
		500,
		{ code: 13, message: 'internal error' },
		'The server could not answer. Try again in a moment.'
	],
	[
		503,
		{ code: 14, message: 'music-metadata is not available, try again later' },
		'The server could not answer. Try again in a moment.'
	]
])('explains status %s with %j', (status, body, message) => {
	expect(errorFor(status, body).message).toBe(message);
});

it('keeps the problem of each field', () => {
	const problem = { field: 'score', description: 'is too high' };
	expect(errorFor(400, { details: [{}, { field_violations: [problem] }] }).problems).toEqual([
		problem
	]);
});
