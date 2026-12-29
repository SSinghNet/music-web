import { accessToken } from '#lib/api/access-token.ts';
import { client, read, type Schemas } from '#lib/api/client.ts';
import { ApiError } from '#lib/api/errors.ts';
import { forgetKept } from './kept.ts';
import { asError } from './resource.svelte.ts';

export type Profile = Schemas['Profile'];

const signedInKey = 'signed-in-user';

export class Session {
	profile = $state.raw<Profile>();
	admin = $state(false);
	starting = $state(false);
	user = $state<string>();
	error = $state.raw<Error>();
	#version = 0;

	constructor() {
		accessToken.onlost = () => this.#end();
	}

	start = async () => {
		const user = localStorage.getItem(signedInKey);
		if (user === null) return;
		const version = ++this.#version;
		this.user = user;
		this.starting = true;
		this.error = undefined;
		try {
			await this.#loadProfile(version);
		} catch (error) {
			if (version !== this.#version) return;
			if (error instanceof ApiError && error.status === 401) this.#end();
			else {
				this.user = undefined;
				this.error = asError(error);
			}
		} finally {
			if (version === this.#version) this.starting = false;
		}
	};

	async signIn(username: string, password: string) {
		await accessToken.login(username, password);
		await this.#loadProfile(++this.#version);
	}

	signOut = async () => {
		await accessToken.logout();
		this.#end();
	};

	signInAgain() {
		accessToken.forget();
		this.#end();
	}

	update(profile: Profile) {
		if (this.profile?.id === profile.id) this.profile = profile;
	}

	followOtherTabs = (event: StorageEvent) => {
		if (event.key === signedInKey || event.key === null) this.#catchUp();
	};

	followAfterReturn = (event: PageTransitionEvent) => {
		if (event.persisted) this.#catchUp();
	};

	#catchUp() {
		const user = localStorage.getItem(signedInKey);
		if (user === (this.profile?.id ?? null)) return;
		accessToken.forget();
		this.#clear();
		void this.start();
	}

	async #loadProfile(version: number) {
		const { profile, admin } = await read(client.GET('/v1/me'));
		if (version !== this.#version) return;
		if (!profile) throw new Error('The answer is empty.');
		this.user = profile.id;
		this.profile = profile;
		this.admin = admin;
		this.error = undefined;
		localStorage.setItem(signedInKey, profile.id);
	}

	#end() {
		localStorage.removeItem(signedInKey);
		this.#clear();
	}

	#clear() {
		this.#version++;
		this.starting = false;
		forgetKept();
		this.user = undefined;
		this.profile = undefined;
		this.admin = false;
		this.error = undefined;
	}
}

export const session = new Session();
