import type { Page } from '#lib/api/catalog.ts';
import { asError } from './resource.svelte';

type Place = { token: string; start: number };

export class Pager<T extends { id: string }> {
	items = $state.raw<T[]>([]);
	total = $state(0);
	page = $state(1);
	error = $state.raw<Error>();
	loading = $state(false);
	started = $state(false);
	hasMore = $state(false);
	#places = $state.raw<Place[]>([{ token: '', start: 0 }]);
	#size = $state(0);
	#wanted = 1;
	#request: Promise<void>;
	#fetchPage: (token: string) => Promise<Page<T>>;

	constructor(fetchPage: (token: string) => Promise<Page<T>>) {
		this.#fetchPage = fetchPage;
		this.#request = this.#load(1);
	}

	get start() {
		return this.#places[this.page - 1].start;
	}

	get pages() {
		const reached = this.page + (this.hasMore ? 1 : 0);
		return this.#size > 0 ? Math.max(reached, Math.ceil(this.total / this.#size)) : reached;
	}

	show = async (page: number) => {
		if (this.loading || page < 1 || page > this.#places.length) return;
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
			let found = await this.#fetchPage(this.#places[shown - 1].token);
			while (found.items.length === 0 && shown > 1) {
				shown -= 1;
				found = await this.#fetchPage(this.#places[shown - 1].token);
			}
			const { start } = this.#places[shown - 1];
			const places = this.#places.slice(0, shown);
			if (found.next) places.push({ token: found.next, start: start + found.items.length });
			if (shown === 1) this.#size = found.items.length;
			this.#places = places;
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
