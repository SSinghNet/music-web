import type { Page } from '#lib/api/catalog.ts';
import { asError } from './resource.svelte';

export class GrowingList<T extends { id: string }> {
	items = $state.raw<T[]>([]);
	total = $state(0);
	error = $state.raw<Error>();
	loading = $state(false);
	started = $state(false);
	hasMore = $state(true);
	#loaded = 0;
	#fetchPage: (page: number) => Promise<Page<T>>;

	constructor(fetchPage: (page: number) => Promise<Page<T>>) {
		this.#fetchPage = fetchPage;
		void this.load();
	}

	load = async () => {
		if (this.loading || !this.hasMore) return;
		this.loading = true;
		this.error = undefined;
		try {
			const page = await this.#fetchPage(this.#loaded + 1);
			const known = new Set(this.items.map((item) => item.id));
			this.items = [...this.items, ...page.items.filter((item) => !known.has(item.id))];
			this.total = page.total;
			this.#loaded += 1;
			this.hasMore = page.next !== '';
			this.started = true;
		} catch (error) {
			this.error = asError(error);
		} finally {
			this.loading = false;
		}
	};
}
