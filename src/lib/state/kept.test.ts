import { beforeEach, expect, it, vi } from 'vitest';
import { client } from '#lib/api/client.ts';
import { expectReturn, forgetKept, isKept, keep } from './kept.ts';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'http://app.test'));

const make = () => ({ error: undefined as Error | undefined });

beforeEach(() => {
	forgetKept();
	expectReturn(false);
});

it('gives the same state back only when returning', () => {
	const first = keep('releases', make);
	expect(keep('releases', make)).not.toBe(first);
	const latest = keep('releases', make);
	expectReturn(true);
	expect(keep('releases', make)).toBe(latest);
	expect(keep('artists', make)).not.toBe(latest);
});

it('starts again after an error', () => {
	const failed = keep('releases', () => ({ error: new Error('busy') }));
	expectReturn(true);
	expect(keep('releases', make)).not.toBe(failed);
});

it('forgets the oldest state first', () => {
	const first = keep('0', make);
	const second = keep('1', make);
	for (let n = 2; n <= 100; n++) keep(String(n), make);
	expectReturn(true);
	expect(keep('1', make)).toBe(second);
	expect(keep('0', make)).not.toBe(first);
});

it('forgets everything after a change, but not after reading', async () => {
	vi.stubGlobal('fetch', async () => Response.json({}));
	const before = keep('releases', make);
	expect(isKept(before)).toBe(true);
	expectReturn(true);
	await client.GET('/v1/tags');
	expect(keep('releases', make)).toBe(before);
	await client.POST('/v1/auth/logout', { body: { refresh_token: '' } });
	expect(isKept(before)).toBe(false);
	expect(keep('releases', make)).not.toBe(before);
	vi.unstubAllGlobals();
});
