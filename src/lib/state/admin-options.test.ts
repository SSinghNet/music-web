import { beforeEach, expect, it, vi } from 'vitest';
import { AdminOptions } from './admin-options.svelte.ts';
import { session } from './session.svelte.ts';

const key = 'admin-options';

beforeEach(() => {
	localStorage.clear();
	session.admin = true;
	return () => {
		session.admin = false;
		vi.restoreAllMocks();
	};
});

it('shows the options until they are switched off', () => {
	const options = new AdminOptions();
	expect(options).toMatchObject({ on: true, shown: true });
	options.on = false;
	expect(options).toMatchObject({ on: false, shown: false });
});

it('never shows them to someone who is not an admin', () => {
	session.admin = false;
	expect(new AdminOptions()).toMatchObject({ on: true, shown: false });
});

it('remembers the choice in the browser', () => {
	new AdminOptions().on = false;
	const next = new AdminOptions();
	expect(next.on).toBe(false);
	next.on = true;
	expect(new AdminOptions().on).toBe(true);
	expect(localStorage).toHaveLength(0);
});

it('follows another tab', () => {
	const options = new AdminOptions();
	localStorage.setItem(key, 'hidden');
	options.followOtherTabs(new StorageEvent('storage', { key: 'something-else' }));
	expect(options.on).toBe(true);
	options.followOtherTabs(new StorageEvent('storage', { key }));
	expect(options.on).toBe(false);
	localStorage.clear();
	options.followOtherTabs(new StorageEvent('storage', { key: null }));
	expect(options.on).toBe(true);
});

it('notices a change made while the browser had put the page away', () => {
	const options = new AdminOptions();
	localStorage.setItem(key, 'hidden');
	options.followAfterReturn(new PageTransitionEvent('pageshow', { persisted: false }));
	expect(options.on).toBe(true);
	options.followAfterReturn(new PageTransitionEvent('pageshow', { persisted: true }));
	expect(options.on).toBe(false);
});

it('still switches when the browser blocks storage', () => {
	for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
		vi.spyOn(Storage.prototype, method).mockImplementation(() => {
			throw new DOMException('Blocked', 'SecurityError');
		});
	}
	const options = new AdminOptions();
	expect(options.on).toBe(true);
	options.on = false;
	expect(options.on).toBe(false);
	options.on = true;
	expect(options.on).toBe(true);
});
