import type { MetadataSearchType } from '#lib/api/admin.ts';
import type { PendingItem } from '#lib/api/admin-pending.ts';

const types: Record<string, { api: MetadataSearchType; label: string; none: string }> = {
	all: {
		api: 'METADATA_SEARCH_TYPE_UNSPECIFIED',
		label: 'Releases and artists',
		none: 'No releases found.'
	},
	album: { api: 'METADATA_SEARCH_TYPE_ALBUM', label: 'Albums', none: 'No albums found.' },
	ep: { api: 'METADATA_SEARCH_TYPE_EP', label: 'EPs', none: 'No EPs found.' },
	single: { api: 'METADATA_SEARCH_TYPE_SINGLE', label: 'Singles', none: 'No singles found.' },
	track: { api: 'METADATA_SEARCH_TYPE_TRACK', label: 'Tracks', none: 'No tracks found.' },
	artist: { api: 'METADATA_SEARCH_TYPE_ARTIST', label: 'Artists', none: 'No artists found.' }
};

export const anyMetadataType = 'all';
export const artistMetadataType = 'artist';

export const metadataTypeOptions = Object.entries(types).map(([value, { label }]) => ({
	value,
	label
}));
export const releaseMetadataTypeOptions = metadataTypeOptions
	.filter(({ value }) => value !== artistMetadataType)
	.map((option) => (option.value === anyMetadataType ? { ...option, label: 'Releases' } : option));

export function metadataTypeChoice(params: URLSearchParams): string {
	const type = params.get('type') ?? '';
	return Object.hasOwn(types, type) ? type : anyMetadataType;
}

export function metadataSearchType(choice: string): MetadataSearchType {
	return types[choice].api;
}

export function nothingFound(choice: string): string {
	return types[choice].none;
}

export function pendingMetadataType(item: PendingItem): string {
	return item.original?.type === 'RELEASE_TYPE_TRACK' ? 'track' : anyMetadataType;
}
