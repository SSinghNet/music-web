import { GroupedNewMusic } from '#lib/components/catalog/new-music-groups.ts';
import { newMusicChoices } from '#lib/filters.ts';
import { keep } from '#lib/state/kept.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => {
	const choices = newMusicChoices(url.searchParams);
	return {
		choices,
		items: keep(`new music ${JSON.stringify(choices)}`, () => new GroupedNewMusic(choices))
	};
};
