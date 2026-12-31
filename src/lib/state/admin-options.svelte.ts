import { session } from './session.svelte.ts';

const key = 'admin-options';
const hidden = 'hidden';

function stored() {
	try {
		return localStorage.getItem(key) !== hidden;
	} catch {
		return true;
	}
}

function store(on: boolean) {
	try {
		if (on) localStorage.removeItem(key);
		else localStorage.setItem(key, hidden);
	} catch {
		return;
	}
}

export class AdminOptions {
	#on = $state(stored());

	get on() {
		return this.#on;
	}

	set on(value: boolean) {
		this.#on = value;
		store(value);
	}

	get shown() {
		return session.admin && this.#on;
	}

	followOtherTabs = (event: StorageEvent) => {
		if (event.key === key || event.key === null) this.#on = stored();
	};

	followAfterReturn = (event: PageTransitionEvent) => {
		if (event.persisted) this.#on = stored();
	};
}

export const adminOptions = new AdminOptions();
