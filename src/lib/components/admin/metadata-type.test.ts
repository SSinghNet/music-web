import { expect, it } from 'vitest';
import type { PendingItem } from '#lib/api/admin-pending.ts';
import {
	metadataSearchType,
	metadataTypeChoice,
	metadataTypeOptions,
	pendingMetadataType,
	releaseMetadataTypeOptions
} from './metadata-type.ts';

it.each([
	['type=track', 'METADATA_SEARCH_TYPE_TRACK'],
	['type=artist', 'METADATA_SEARCH_TYPE_ARTIST'],
	['type=all', 'METADATA_SEARCH_TYPE_UNSPECIFIED'],
	['', 'METADATA_SEARCH_TYPE_UNSPECIFIED'],
	['type=toString', 'METADATA_SEARCH_TYPE_UNSPECIFIED']
])('reads "%s" from the address as %s', (query, type) => {
	expect(metadataSearchType(metadataTypeChoice(new URLSearchParams(query)))).toBe(type);
});

it('names both kinds that a search without a type finds', () => {
	expect(metadataTypeOptions[0]).toEqual({ value: 'all', label: 'Releases and artists' });
});

it('offers no artists where a release is chosen', () => {
	expect(releaseMetadataTypeOptions.map(({ label }) => label)).toEqual([
		'Releases',
		'Albums',
		'EPs',
		'Singles',
		'Tracks'
	]);
});

it.each([
	['RELEASE_TYPE_TRACK', 'track'],
	['RELEASE_TYPE_ALBUM', 'all'],
	['RELEASE_TYPE_UNSPECIFIED', 'all']
] as const)(
	'starts with %s of a pending item as %s, since a scraped album may be an EP',
	(type, choice) => {
		const original = { title: '', artists: [], tags: [], review_markdown: '', type };
		expect(pendingMetadataType({ original } as unknown as PendingItem)).toBe(choice);
	}
);
