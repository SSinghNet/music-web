import createClient from 'openapi-fetch';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export const client = createClient<paths>({ baseUrl: import.meta.env.VITE_API_URL ?? '' });

type Result<T> = { data?: T; error?: unknown; response: Response };

export async function read<T>(request: Promise<Result<T>>): Promise<T> {
	let result: Result<T>;
	try {
		result = await request;
	} catch {
		throw new ApiError(0, 'The server could not be reached.');
	}
	if (!result.response.ok || typeof result.data !== 'object' || result.data === null) {
		throw new ApiError(result.response.status, messageFor(result.response.status));
	}
	return result.data;
}

function messageFor(status: number): string {
	switch (status) {
		case 400:
			return 'This address or filter is not valid.';
		case 404:
			return 'Not found.';
		default:
			return 'The server could not answer. Try again in a moment.';
	}
}
