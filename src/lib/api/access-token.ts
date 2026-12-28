import { baseUrl } from './base-url.ts';
import { ApiError, errorFor } from './errors.ts';
import type { components } from './schema';

type Tokens = components['schemas']['Tokens'];
type Grant = { tokens?: Tokens };

const spareMilliseconds = 30_000;
const lockName = 'refresh-token';

async function post(path: string, body: object): Promise<Response> {
	try {
		return await fetch(`${baseUrl}${path}`, {
			method: 'POST',
			credentials: 'include',
			keepalive: true,
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(body)
		});
	} catch {
		throw errorFor(0);
	}
}

function oneAtATime<T>(work: () => Promise<T>): Promise<T> {
	return navigator.locks ? navigator.locks.request(lockName, work) : work();
}

export class AccessToken {
	onlost: () => void = () => {};
	#value = '';
	#usableUntil = 0;
	#generation = 0;
	#refreshing?: Promise<string>;

	async get(): Promise<string> {
		return this.#value && Date.now() < this.#usableUntil ? this.#value : this.#refresh();
	}

	async replace(rejected: string): Promise<string> {
		return this.#value && this.#value !== rejected ? this.#value : this.#refresh();
	}

	forget() {
		this.#generation++;
		this.#value = '';
		this.#refreshing = undefined;
	}

	async login(username: string, password: string): Promise<void> {
		await oneAtATime(async () => {
			const response = await post('/v1/auth/login', {
				username,
				password,
				refresh_token_in_cookie: true
			});
			if (response.status === 401) throw new ApiError(401, 'The username or password is wrong.');
			this.forget();
			this.#keep(await grantOf(response));
		});
	}

	async logout(): Promise<void> {
		await oneAtATime(async () => {
			const response = await post('/v1/auth/logout', {});
			if (!response.ok) throw errorFor(response.status);
			this.forget();
		});
	}

	#refresh(): Promise<string> {
		this.#refreshing ??= this.#requestNew();
		return this.#refreshing;
	}

	async #requestNew(): Promise<string> {
		const generation = this.#generation;
		try {
			return await oneAtATime(async () => {
				const response = await post('/v1/auth/refresh', {});
				if (generation !== this.#generation) throw errorFor(401);
				if (response.status === 401) {
					this.forget();
					this.onlost();
				}
				return this.#keep(await grantOf(response));
			});
		} finally {
			if (generation === this.#generation) this.#refreshing = undefined;
		}
	}

	#keep(tokens: Tokens): string {
		const lifetime = Date.parse(tokens.access_token_expires_at ?? '') - Date.now();
		this.#value = tokens.access_token;
		this.#usableUntil = Date.now() + Math.max(lifetime - spareMilliseconds, 0);
		return this.#value;
	}
}

async function grantOf(response: Response): Promise<Tokens> {
	const body: Grant | undefined = await response.json().catch(() => undefined);
	if (!response.ok || !body?.tokens) throw errorFor(response.status, body);
	return body.tokens;
}

export const accessToken = new AccessToken();
