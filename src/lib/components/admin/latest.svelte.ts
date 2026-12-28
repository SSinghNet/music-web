import { asError } from '#lib/state/resource.svelte.ts';

export class Latest<T> {
	value = $state.raw<T>();
	error = $state.raw<Error>();
	loading = $state(false);
	#version = 0;
	#fetch: () => Promise<T>;

	constructor(fetch: () => Promise<T>) {
		this.#fetch = fetch;
		void this.load();
	}

	load = async () => {
		const version = ++this.#version;
		this.loading = true;
		this.error = undefined;
		try {
			const value = await this.#fetch();
			if (version === this.#version) this.value = value;
		} catch (error) {
			if (version === this.#version) this.error = asError(error);
		} finally {
			if (version === this.#version) this.loading = false;
		}
	};

	set(value: T) {
		this.#version++;
		this.value = value;
		this.error = undefined;
		this.loading = false;
	}
}
