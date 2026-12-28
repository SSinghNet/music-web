import { ApiError } from '#lib/api/errors.ts';

export class Resource<T> {
	value = $state.raw<T>();
	error = $state.raw<Error>();
	loading = $state(false);
	#fetch: () => Promise<T>;

	constructor(fetch: () => Promise<T>) {
		this.#fetch = fetch;
		void this.load();
	}

	load = async () => {
		if (this.loading) return;
		this.loading = true;
		this.error = undefined;
		try {
			this.value = await this.#fetch();
		} catch (error) {
			this.error = asError(error);
		} finally {
			this.loading = false;
		}
	};
}

export function asError(error: unknown): Error {
	return error instanceof ApiError ? error : new Error('Something went wrong.', { cause: error });
}
