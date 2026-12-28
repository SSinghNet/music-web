import type {
	NewMusicFilters,
	ReleaseFilters,
	ReleaseSort,
	ReleaseType
} from '#lib/api/catalog.ts';

const types: Record<string, { api: ReleaseType; label: string; plural: string }> = {
	album: { api: 'RELEASE_TYPE_ALBUM', label: 'Album', plural: 'Albums' },
	ep: { api: 'RELEASE_TYPE_EP', label: 'EP', plural: 'EPs' },
	single: { api: 'RELEASE_TYPE_SINGLE', label: 'Single', plural: 'Singles' },
	track: { api: 'RELEASE_TYPE_TRACK', label: 'Track', plural: 'Tracks' },
	broadcast: { api: 'RELEASE_TYPE_BROADCAST', label: 'Broadcast', plural: 'Broadcasts' },
	other: { api: 'RELEASE_TYPE_OTHER', label: 'Other', plural: 'Other' }
};

const sorts: Record<string, { api: ReleaseSort; label: string }> = {
	newest: { api: 'RELEASE_SORT_NEWEST', label: 'Newest' },
	oldest: { api: 'RELEASE_SORT_OLDEST', label: 'Oldest' },
	title: { api: 'RELEASE_SORT_TITLE', label: 'Title' },
	score: { api: 'RELEASE_SORT_HIGHEST_SCORE', label: 'Highest score' },
	added: { api: 'RELEASE_SORT_RECENTLY_ADDED', label: 'Recently added' }
};

export const defaultSort = 'newest';

const options = (choices: Record<string, { label: string }>) =>
	Object.entries(choices).map(([value, { label }]) => ({ value, label }));

export const typeOptions = options(types);
export const sortOptions = options(sorts);

export function typeLabel(type: ReleaseType): string {
	return Object.values(types).find(({ api }) => api === type)?.label ?? '';
}

export type ReleaseChoices = { types: string[]; sort: string; from: string; to: string };
export type NewMusicChoices = { types: string[]; sources: string[]; labels: string[] };

export function releaseChoices(params: URLSearchParams): ReleaseChoices {
	const sort = params.get('sort') ?? '';
	return {
		types: knownTypes(params),
		sort: Object.hasOwn(sorts, sort) ? sort : defaultSort,
		from: year(params.get('from')),
		to: year(params.get('to'))
	};
}

export function newMusicChoices(params: URLSearchParams): NewMusicChoices {
	return {
		types: knownTypes(params),
		sources: params.getAll('source').filter(Boolean),
		labels: params.getAll('label').filter(Boolean)
	};
}

export function releaseFilters(choices: ReleaseChoices): ReleaseFilters {
	return {
		types: choices.types.map((type) => types[type].api),
		sort: sorts[choices.sort].api,
		fromYear: choices.from ? Number(choices.from) : undefined,
		toYear: choices.to ? Number(choices.to) : undefined
	};
}

export function newMusicFilters(choices: NewMusicChoices): NewMusicFilters {
	return { ...choices, types: choices.types.map((type) => types[type].api) };
}

export function newMusicGroups(choices: NewMusicChoices) {
	return Object.entries(types)
		.filter(([type]) => choices.types.length === 0 || choices.types.includes(type))
		.map(([type, { plural }]) => ({
			name: plural,
			filters: newMusicFilters({ ...choices, types: [type] })
		}));
}

export function countChosen(...choices: (string | string[])[]): number {
	return choices.reduce<number>(
		(sum, choice) => sum + (Array.isArray(choice) ? choice.length : Number(choice !== '')),
		0
	);
}

export function withChosen(offered: string[], chosen: string[]) {
	return [...new Set([...offered, ...chosen])].map((value) => ({ value, label: value }));
}

function knownTypes(params: URLSearchParams): string[] {
	return [...new Set(params.getAll('type'))].filter((type) => Object.hasOwn(types, type));
}

function year(raw: string | null): string {
	return raw !== null && /^\d{1,4}$/.test(raw) && Number(raw) > 0 ? raw : '';
}
