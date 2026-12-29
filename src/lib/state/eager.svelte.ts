import { asError, type Resource } from './resource.svelte.ts';

type Work<T> = {
	fetch: () => Promise<T>;
	next: (saved: T, shown: T) => (() => Promise<T>) | undefined;
	take?: (found: T, shown: T) => T;
	onshow?: (shown: T, settled: boolean) => void;
};

export class Eager<T> {
	error = $state.raw<Error>();
	#resource: Resource<T>;
	#work: Work<T>;
	#changes = 0;
	#saving?: Promise<void>;

	constructor(resource: Resource<T>, work: Work<T>) {
		this.#resource = resource;
		this.#work = work;
	}

	change(to: (shown: T) => T) {
		const saved = this.#resource.value;
		if (saved === undefined) return;
		this.#changes++;
		this.error = undefined;
		this.#resource.value = to(saved);
		this.#work.onshow?.(this.#resource.value, false);
		this.#saving ??= this.#save(saved).finally(() => (this.#saving = undefined));
	}

	refresh = async () => {
		await this.#saving;
		await this.#fetch();
	};

	async #save(before: T) {
		let saved = before;
		do {
			try {
				let step;
				while ((step = this.#step(saved))) saved = await step();
			} catch (error) {
				if (this.#step(saved)) this.error = asError(error);
				this.#show(saved);
			}
			saved = (await this.#fetch().catch(() => undefined)) ?? saved;
		} while (this.#step(saved));
		if (this.#resource.value !== undefined) this.#work.onshow?.(this.#resource.value, true);
	}

	async #fetch() {
		const changes = this.#changes;
		const found = await this.#work.fetch();
		if (changes === this.#changes) this.#show(found);
		return found;
	}

	#step(saved: T) {
		const shown = this.#resource.value;
		return shown === undefined ? undefined : this.#work.next(saved, shown);
	}

	#show(found: T) {
		const shown = this.#resource.value;
		const take = this.#work.take;
		this.#resource.value = shown !== undefined && take ? take(found, shown) : found;
	}
}
