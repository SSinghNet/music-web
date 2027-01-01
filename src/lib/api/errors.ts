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

const failedPrecondition = 9;

type Body = { code?: number; message?: string; details?: { field_violations?: Problem[] }[] };

export function errorFor(status: number, body?: unknown): ApiError {
	const { code, message, details } = (
		typeof body === 'object' && body !== null ? body : {}
	) as Body;
	const problems = (details ?? []).flatMap((detail) => detail.field_violations ?? []);
	return new ApiError(status, messageFor(status, message, code), problems);
}

function messageFor(status: number, detail = '', code?: number): string {
	if (code === failedPrecondition && detail) return sentence(detail);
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
			return detail ? sentence(detail) : 'This already exists.';
		case 429:
			return detail ? sentence(detail) : 'Too many attempts. Try again later.';
		case 501:
			return 'This is not set up on the server.';
		default:
			return `The server could not answer. Try again in a moment.${errorID(detail)}`;
	}
}

function errorID(detail: string): string {
	const id = /^internal error ([A-Z2-7]{8})$/.exec(detail)?.[1];
	return id ? ` (${id})` : '';
}

function sentence(text: string): string {
	return `${text[0].toUpperCase()}${text.slice(1)}${/[.!?]$/.test(text) ? '' : '.'}`;
}
