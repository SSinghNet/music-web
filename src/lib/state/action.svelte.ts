import { asError } from './resource.svelte.ts';

export class Action {
	busy = $state(false);
	done = $state(false);
	error = $state.raw<Error>();
	#work: () => Promise<unknown>;

	constructor(work: () => Promise<unknown>) {
		this.#work = work;
	}

	run = async () => {
		if (this.busy) return;
		this.busy = true;
		this.done = false;
		this.error = undefined;
		try {
			await this.#work();
			this.done = true;
		} catch (error) {
			this.error = asError(error);
		} finally {
			this.busy = false;
		}
	};
}
