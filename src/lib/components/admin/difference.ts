import { creditText } from '#lib/api/admin.ts';
import type {
	ArtistCredit,
	Link,
	Medium,
	PartialDate,
	ReleaseRecordLabel,
	SourcedText
} from '#lib/api/catalog.ts';
import { typeLabel } from '#lib/filters.ts';
import { formatDate, formatDuration, formatNumber } from '#lib/format.ts';

const labels: Record<string, string> = {
	title: 'Title',
	artist_credits: 'Artists',
	type: 'Type',
	secondary_types: 'Other types',
	release_date: 'Release date',
	first_release_date: 'First release date',
	disambiguation: 'Note',
	duration: 'Length',
	tags: 'Tags',
	links: 'Links',
	description: 'Description',
	listen_count: 'ListenBrainz listens',
	listener_count: 'ListenBrainz listeners',
	musicbrainz_rating: 'MusicBrainz rating',
	musicbrainz_votes: 'MusicBrainz votes',
	media: 'Tracks',
	record_labels: 'Labels'
};

export function fieldLabel(field: string): string {
	return labels[field] ?? field;
}

export function describeDifference(field: string, stored: unknown, current: unknown) {
	const texts = { stored: describe(field, stored), current: describe(field, current) };
	if (texts.stored !== texts.current) return texts;
	return { stored: raw(stored), current: raw(current) };
}

function describe(field: string, value: unknown): string {
	if (value === null || value === undefined || value === '') return 'Nothing';
	if (Array.isArray(value) && value.length === 0) return 'Nothing';
	try {
		return known(field, value) || raw(value);
	} catch {
		return raw(value);
	}
}

function known(field: string, value: unknown): string {
	switch (field) {
		case 'artist_credits':
			return creditText(value as ArtistCredit[]);
		case 'type':
			return typeLabel(value as Parameters<typeof typeLabel>[0]);
		case 'secondary_types':
		case 'tags':
			return (value as string[]).join(', ');
		case 'record_labels':
			return (value as ReleaseRecordLabel[]).map(({ name }) => name).join(', ');
		case 'release_date':
		case 'first_release_date':
			return formatDate(value as PartialDate);
		case 'duration':
			return formatDuration(value as string);
		case 'links':
			return (value as Link[]).map((link) => `${link.type}: ${link.url}`).join('\n');
		case 'description': {
			const { text, source_url, license } = value as SourcedText;
			return [text, source_url, license].filter(Boolean).join('\n');
		}
		case 'listen_count':
		case 'listener_count':
		case 'musicbrainz_votes':
			return formatNumber(value as string | number);
		case 'media':
			return (value as Medium[]).flatMap(trackLines).join('\n');
		default:
			return raw(value);
	}
}

function trackLines(medium: Medium): string[] {
	const heading = [`${medium.format || 'Disc'} ${medium.position}`, medium.title];
	return [
		heading.filter(Boolean).join(': '),
		...medium.tracks.map((track) =>
			[
				`${track.number || track.position}. ${track.title}`,
				creditText(track.artist_credits),
				formatDuration(track.duration)
			]
				.filter(Boolean)
				.join(', ')
		)
	];
}

function raw(value: unknown): string {
	return typeof value === 'string' ? value : (JSON.stringify(value, null, 2) ?? 'Nothing');
}
