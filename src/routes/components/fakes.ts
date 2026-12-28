import type { Page } from '#lib/api/catalog.ts';
import { ApiError } from '#lib/api/errors.ts';
import { Latest } from '#lib/components/admin/latest.svelte.ts';
import { Pager } from '#lib/state/pager.svelte.ts';
import { Resource } from '#lib/state/resource.svelte.ts';

export const unavailable = new ApiError(503, 'The server could not answer. Try again in a moment.');
export const invalid = new ApiError(400, 'This is not valid.', [
	{ field: 'name', description: 'must have at least 1 character' },
	{ field: 'description', description: 'must have at most 2,000 characters' }
]);

export const nothing = () => {};
export const succeed = async () => {};
export const wait = () => new Promise<never>(() => {});
export const failWith = (error: Error) => async (): Promise<never> => {
	throw error;
};
export const fail = failWith(unavailable);

export const resourceOf = <T>(value: T) => new Resource<T>(async () => value);
export const latestOf = <T>(value: T) => new Latest<T>(async () => value);

export function pagerOf<T extends { id: string }>(items: T[], first = items.length) {
	return new Pager<T>(async (page): Promise<Page<T>> => {
		const start = (page - 1) * first;
		const end = start + first;
		return {
			items: items.slice(start, end),
			next: end < items.length ? String(end) : '',
			total: items.length
		};
	});
}

export function pagerThatFailsAfter<T extends { id: string }>(items: T[]) {
	const pager = new Pager<T>(async (page) => {
		if (page > 1) throw unavailable;
		return { items, next: 'more', total: items.length * 2 };
	});
	void pager.reload().then(() => pager.show(2));
	return pager;
}
