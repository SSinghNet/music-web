import { accessToken } from '#lib/api/access-token.ts';
import { client, read, type Schemas } from '#lib/api/client.ts';
import { ApiError } from '#lib/api/errors.ts';
import { asError } from './resource.svelte.ts';

export type Profile = Schemas['Profile'];

const signedInKey = 'signed-in-user';

export class Session {
	profile = $state.raw<Profile>();
	admin = $state(false);
	starting = $state(false);
	error = $state.raw<Error>();

	constructor() {
		accessToken.onlost = () => this.#end();
	}

	start = async () => {
		if (localStorage.getItem(signedInKey) === null) return;
		this.starting = true;
		this.error = undefined;
		try {
			await this.#loadProfile();
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) this.#end();
			else this.error = asError(error);
		} finally {
			this.starting = false;
		}
	};

	async signIn(username: string, password: string) {
		await accessToken.login(username, password);
		await this.#loadProfile();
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
		if (event.key !== signedInKey && event.key !== null) return;
		const user = localStorage.getItem(signedInKey);
		if (user === (this.profile?.id ?? null)) return;
		accessToken.forget();
		this.#clear();
		void this.start();
	};

	async #loadProfile() {
		const { profile, admin } = await read(client.GET('/v1/me'));
		if (!profile) throw new Error('The answer is empty.');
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
		this.profile = undefined;
		this.admin = false;
		this.error = undefined;
	}
}

export const session = new Session();
