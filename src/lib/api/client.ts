import createClient from 'openapi-fetch';
import { accessToken } from './access-token.ts';
import { apiPath, baseUrl } from './base-url.ts';
import { ApiError, errorFor } from './errors.ts';
import { forgetKept } from '#lib/state/kept.ts';
import type { components, paths } from './schema';

export type Schemas = components['schemas'];

export function needsSignIn(method: string, path: string): boolean {
	if (path.startsWith('/v1/auth/')) return false;
	return method !== 'GET' || /^\/v1\/(me|admin)(\/|$)/.test(path);
}

async function send(request: Request): Promise<Response> {
	try {
		return await answerTo(request);
	} finally {
		if (request.method !== 'GET') forgetKept();
	}
}

async function answerTo(request: Request): Promise<Response> {
	if (!needsSignIn(request.method, apiPath(request.url))) return fetch(request);
	const again = request.clone();
	const token = await accessToken.get();
	const response = await fetch(authorized(request, token));
	if (response.status !== 401) return response;
	return fetch(authorized(again, await accessToken.replace(token)));
}

function authorized(request: Request, token: string): Request {
	request.headers.set('Authorization', `Bearer ${token}`);
	return request;
}

export const client = createClient<paths>({ baseUrl, fetch: send });

type Result<T> = { data?: T; error?: unknown; response: Response };

export async function read<T>(request: Promise<Result<T>>): Promise<T> {
	let result: Result<T>;
	try {
		result = await request;
	} catch (error) {
		throw error instanceof ApiError ? error : errorFor(0);
	}
	if (!result.response.ok || typeof result.data !== 'object' || result.data === null) {
		throw errorFor(result.response.status, result.error);
	}
	return result.data;
}
