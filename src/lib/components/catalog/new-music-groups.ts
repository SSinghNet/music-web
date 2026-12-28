import { listNewMusic, type NewMusicItem } from '#lib/api/catalog.ts';
import { newMusicGroups, type NewMusicChoices } from '#lib/filters.ts';
import { Pager } from '#lib/state/pager.svelte.ts';

const groupSize = 8;

export type NewMusicGroup = { name: string; pager: Pager<NewMusicItem> };

export class GroupedNewMusic {
	groups: NewMusicGroup[];

	constructor(choices: NewMusicChoices) {
		this.groups = newMusicGroups(choices).map(({ name, filters }) => ({
			name,
			pager: new Pager((token) => listNewMusic(filters, token, groupSize))
		}));
	}

	get error() {
		return this.groups.find(({ pager }) => pager.error)?.pager.error;
	}
}
