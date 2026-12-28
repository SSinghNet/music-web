import type { Page } from '#lib/api/catalog.ts';
import { asError } from '#lib/state/resource.svelte.ts';
import { Pager } from '#lib/state/pager.svelte.ts';

type FetchPage<T> = (token: string, size?: number) => Promise<Page<T>>;

const smallestPage = 25;
const largestPage = 100;

export class ReloadablePager<T extends { id: string }> extends Pager<T> {
	#progress: { next: string; request: Promise<unknown> };
	#fetchSized: FetchPage<T>;

	constructor(fetchPage: FetchPage<T>) {
		const progress = { next: '', request: Promise.resolve() as Promise<unknown> };
		super(() => {
			const request = fetchPage(progress.next).then((page) => {
				progress.next = page.next;
				return page;
			});
			progress.request = request;
			return request;
		});
		this.#progress = progress;
		this.#fetchSized = fetchPage;
	}

	reload = async () => {
		while (this.loading) await Promise.allSettled([this.#progress.request]);
		this.loading = true;
		this.error = undefined;
		const work = this.#fetchLoaded(this.items.length);
		this.#progress.request = work;
		try {
			const page = await work;
			this.items = page.items;
			this.total = page.total;
			this.#progress.next = page.next;
			this.hasMore = page.next !== '';
			this.started = true;
		} catch (error) {
			this.items = [];
			this.#progress.next = '';
			this.hasMore = true;
			this.started = false;
			this.error = asError(error);
		} finally {
			this.loading = false;
		}
	};

	async #fetchLoaded(count: number): Promise<Page<T>> {
		const items = new Map<string, T>();
		let next = '';
		let total: number;
		do {
			const missing = count - items.size;
			const size = Math.min(Math.max(missing, smallestPage), largestPage);
			const page = await this.#fetchSized(next, size);
			for (const item of page.items) items.set(item.id, item);
			({ next, total } = page);
		} while (next !== '' && items.size < count);
		return { items: [...items.values()], next, total };
	}
}
