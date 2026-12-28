import type { Page } from '#lib/api/catalog.ts';
import { asError } from './resource.svelte';

type FetchPage<T> = (page: number) => Promise<Page<T>>;

export function byToken<T>(fetchPage: (token: string) => Promise<Page<T>>): FetchPage<T> {
	const tokens = [''];
	return async (page) => {
		if (page > tokens.length) return { items: [], next: '', total: 0 };
		const found = await fetchPage(tokens[page - 1]);
		tokens.splice(page, Infinity, ...(found.next ? [found.next] : []));
		return found;
	};
}

export class Pager<T extends { id: string }> {
	items = $state.raw<T[]>([]);
	total = $state(0);
	page = $state(1);
	error = $state.raw<Error>();
	loading = $state(false);
	started = $state(false);
	hasMore = $state(false);
	#size = $state(0);
	#wanted = 1;
	#request: Promise<void>;
	#fetchPage: FetchPage<T>;

	constructor(fetchPage: FetchPage<T>) {
		this.#fetchPage = fetchPage;
		this.#request = this.#load(1);
	}

	get start() {
		return (this.page - 1) * this.#size;
	}

	get pages() {
		const reached = this.page + (this.hasMore ? 1 : 0);
		return this.#size > 0 ? Math.max(reached, Math.ceil(this.total / this.#size)) : reached;
	}

	show = async (page: number) => {
		if (this.loading || page < 1 || page > Math.max(this.pages, this.#wanted)) return;
		await (this.#request = this.#load(page));
	};

	retry = () => this.show(this.#wanted);

	reload = async () => {
		while (this.loading) await this.#request;
		await (this.#request = this.#load(this.page));
		if (!this.error) return;
		this.items = [];
		this.started = false;
	};

	async #load(page: number) {
		this.loading = true;
		this.error = undefined;
		this.#wanted = page;
		try {
			let shown = page;
			let found = await this.#fetchPage(shown);
			while (found.items.length === 0 && shown > 1) {
				shown = Math.min(shown - 1, Math.ceil(found.total / this.#size) || shown - 1);
				found = await this.#fetchPage(shown);
			}
			if (found.next || shown === 1) this.#size = found.items.length;
			this.page = shown;
			this.items = found.items;
			this.total = found.total;
			this.hasMore = found.next !== '';
			this.started = true;
		} catch (error) {
			this.error = asError(error);
		} finally {
			this.loading = false;
		}
	}
}
