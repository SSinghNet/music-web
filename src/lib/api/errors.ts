export type Problem = { field: string; description: string };

export class ApiError extends Error {
	constructor(
		readonly status: number,
		message: string,
		readonly problems: Problem[] = []
	) {
		super(message);
		this.name = 'ApiError';
	}
}

type Body = { message?: string; details?: { field_violations?: Problem[] }[] };

export function errorFor(status: number, body?: unknown): ApiError {
	const { message, details } = (typeof body === 'object' && body !== null ? body : {}) as Body;
	const problems = (details ?? []).flatMap((detail) => detail.field_violations ?? []);
	return new ApiError(status, messageFor(status, message), problems);
}

function messageFor(status: number, detail = ''): string {
	switch (status) {
		case 0:
			return 'The server could not be reached.';
		case 400:
			return 'This address or filter is not valid.';
		case 401:
			return 'Sign in to do this.';
		case 403:
			return 'You are not allowed to do this.';
		case 404:
			return 'Not found.';
		case 409:
			return detail ? `${detail[0].toUpperCase()}${detail.slice(1)}.` : 'This already exists.';
		case 429:
			return 'Too many attempts. Try again later.';
		case 501:
			return 'This is not set up on the server.';
		default:
			return 'The server could not answer. Try again in a moment.';
	}
}
