import type { FieldDifference, Cover } from '#lib/api/admin-releases.ts';
import type { PendingItem } from '#lib/api/admin-pending.ts';
import type {
	IngestStatus,
	MetadataArtist,
	MetadataCandidate,
	MetadataEdition,
	QueueFailure,
	ScrapeJob,
	User
} from '#lib/api/admin.ts';
import type {
	Artist,
	ArtistCredit,
	ArtistSummary,
	Medium,
	NewMusicItem,
	NewMusicMention,
	Release,
	ReleaseSummary,
	Tag,
	DescribedRecordLabel,
	RecordLabel
} from '#lib/api/catalog.ts';
import type { List, ListItem, Profile, Review, UserSummary } from '#lib/api/library.ts';
import type { Schemas } from '#lib/api/client.ts';
import type { Activity, Statistics } from '#lib/api/social.ts';
import type { SpotifyTrack } from '#lib/api/spotify.ts';

type Session = Schemas['Session'];
type ListenedRelease = Schemas['ListenedRelease'];
type ToListenRelease = Schemas['ToListenRelease'];

const drawing = (width: number, height: number, text: string) =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#999"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="32" fill="#000">${text}</text></svg>`
	)}`;

export const squareImage = drawing(400, 400, 'Square');
export const wideImage = drawing(600, 300, 'Wide');
export const tallImage = drawing(300, 600, 'Tall');
export const brokenImage = 'data:image/png;base64,AAAA';

export const longText =
	'A very long line of sample text that goes on for much longer than most, to show where it wraps and what happens to the things around it when it does';
export const longWord = 'Pneumonoultramicroscopicsilicovolcanoconiosis'.repeat(3);

const day = '2026-12-01T10:00:00Z';
const laterDay = '2026-12-05T18:30:00Z';

export const oneArtist: ArtistCredit[] = [
	{ artist_id: 'sample-1', name: 'Sample Artist', join_phrase: '' }
];
export const manyArtists: ArtistCredit[] = [
	{ artist_id: 'sample-1', name: 'Sample Artist', join_phrase: ', ' },
	{ artist_id: 'sample-2', name: 'Another Artist', join_phrase: ' & ' },
	{ artist_id: 'sample-3', name: 'A Third Artist With a Longer Name', join_phrase: ' feat. ' },
	{ artist_id: 'sample-4', name: 'Guest', join_phrase: '' }
];

export const release: ReleaseSummary = {
	id: 'sample-release',
	title: 'Sample Album',
	artist_credits: oneArtist,
	type: 'RELEASE_TYPE_ALBUM',
	release_date: { year: 2026, month: 12, day: 1 },
	disambiguation: '',
	edition_note: '',
	cover_url: squareImage,
	small_cover_url: squareImage,
	average_score: 84.5,
	tags: [
		{ id: 'sample-1', name: 'trip hop', source: 'TAG_SOURCE_MUSICBRAINZ' },
		{ id: 'sample-2', name: 'ambient', source: 'TAG_SOURCE_MANUAL' }
	]
};
export const releases: Record<string, ReleaseSummary> = {
	Normal: release,
	'Deluxe edition, wide cover, score 100': {
		...release,
		id: 'sample-deluxe',
		edition_note: 'Deluxe edition',
		cover_url: wideImage,
		small_cover_url: wideImage,
		average_score: 100
	},
	'Note, tall cover, score 0': {
		...release,
		id: 'sample-note',
		type: 'RELEASE_TYPE_EP',
		disambiguation: 'the second one',
		cover_url: tallImage,
		small_cover_url: tallImage,
		average_score: 0
	},
	'Missing image, no date, no score': {
		...release,
		id: 'sample-bare',
		type: 'RELEASE_TYPE_SINGLE',
		cover_url: '',
		small_cover_url: '',
		release_date: undefined,
		average_score: undefined
	},
	'Broken image, only a year': {
		...release,
		id: 'sample-broken',
		type: 'RELEASE_TYPE_TRACK',
		cover_url: brokenImage,
		small_cover_url: brokenImage,
		release_date: { year: 1999, month: 0, day: 0 }
	},
	'Long text, many artists': {
		...release,
		id: 'sample-long',
		title: `${longText} ${longWord}`,
		artist_credits: manyArtists,
		edition_note: longText
	}
};
export const manyReleases: ReleaseSummary[] = Array.from({ length: 24 }, (_, index) => ({
	...release,
	id: `sample-many-${index + 1}`,
	title: `Sample Album ${index + 1}`,
	cover_url: index % 5 === 4 ? '' : squareImage,
	small_cover_url: index % 5 === 4 ? '' : squareImage
}));

export const newMusic: Record<string, NewMusicItem> = {
	'With a label': {
		id: 'sample-new-1',
		release,
		source: 'Sample Magazine',
		link: 'https://example.com/review',
		publish_date: day,
		special_label: 'Best New Album'
	},
	'Without a label': {
		id: 'sample-new-2',
		release: { ...release, cover_url: '', small_cover_url: '' },
		source: 'Sample Magazine',
		link: 'https://example.com/review',
		publish_date: day,
		special_label: ''
	},
	...Object.fromEntries(
		['Bandcamp', 'NPR', 'Pitchfork', 'Stereogum', 'The Needle Drop'].map((source) => [
			`From ${source}`,
			{
				id: `sample-new-${source}`,
				release,
				source,
				link: 'https://example.com/review',
				publish_date: day,
				special_label: ''
			}
		])
	)
};

export const imageCredit = {
	author: 'Sample Photographer',
	license: 'CC BY 4.0',
	license_url: 'https://example.com/license',
	source_url: 'https://example.com/photo'
};

export const artist: ArtistSummary = {
	id: 'sample-1',
	name: 'Sample Artist',
	disambiguation: '',
	image_url: squareImage,
	image_credit: imageCredit
};
export const artists: Record<string, ArtistSummary> = {
	Normal: artist,
	'Note, tall image': { ...artist, disambiguation: 'the drummer', image_url: tallImage },
	'Missing image': { ...artist, image_url: '' },
	'Broken image': { ...artist, image_url: brokenImage },
	'Long text': { ...artist, name: longWord, disambiguation: longText }
};

export const tag: Tag = { id: 'sample-tag', name: 'sample rock', release_count: 12345 };
export const longTag: Tag = { id: 'sample-long-tag', name: longText, release_count: 0 };
export const labels: RecordLabel[] = Array.from({ length: 12 }, (_, index) => ({
	id: `sample-label-${index}`,
	name: `Sample Records ${index + 1}`,
	release_count: index * 7
}));
export const longLabel: RecordLabel = {
	id: 'sample-long-label',
	name: longText,
	release_count: 0
};
export const describedLabel: DescribedRecordLabel = {
	...labels[1],
	details: {
		musicbrainz_id: 'sample-musicbrainz-label',
		country: 'GB',
		begin_date: { year: 1983, month: 0, day: 0 },
		end_date: { year: 1999, month: 11, day: 0 },
		ended: true,
		links: [{ type: 'official site', url: 'https://example.com' }],
		parents: [
			{ id: 'sample-label-3', name: 'Sample Records 4' },
			{ id: '', name: 'Sample Holdings' }
		],
		description: {
			text: 'Sample text about the label.',
			source_url: 'https://example.com',
			license: 'CC BY-SA 4.0'
		}
	}
};
export const tags: Tag[] = Array.from({ length: 12 }, (_, index) => ({
	id: `sample-tag-${index}`,
	name: `sample tag ${index + 1}`,
	release_count: (index + 1) * 321
}));

const track = (position: number, title: string, duration?: string, credits = oneArtist) => ({
	position,
	number: '',
	title,
	duration,
	artist_credits: credits,
	recording_id: ''
});
export const medium: Medium = {
	position: 1,
	format: 'CD',
	title: 'The first half',
	tracks: [
		track(1, 'Opening', '215s'),
		track(2, 'An hour and more', '4210s'),
		track(3, 'No length'),
		track(4, longText, '61s', manyArtists)
	]
};
export const vinyl: Medium = {
	position: 2,
	format: 'Vinyl',
	title: '',
	tracks: [
		{ ...track(1, 'Side one', '215s'), number: 'A1' },
		{ ...track(2, 'Side two', '180s'), number: 'B1' }
	]
};
export const emptyMedium: Medium = { position: 3, format: '', title: '', tracks: [] };

export const links = [
	{ type: 'official homepage', url: 'https://www.example.com/album' },
	{ type: 'review', url: 'https://example.org/a/long/address' },
	{ type: 'not a web address', url: 'javascript:void(0)' }
];
export const description = {
	text: `First paragraph. ${longText}.\n\nSecond paragraph.`,
	source_url: 'https://example.com/text',
	license: 'CC BY-SA 4.0'
};
export const newMusicMentions: NewMusicMention[] = [
	{
		id: 'sample-mention-1',
		source: 'Pitchfork',
		link: 'https://example.com/review',
		publish_date: day,
		special_label: 'Best New Album'
	},
	{
		id: 'sample-mention-2',
		source: 'Sample Magazine',
		link: 'https://example.com/other-review',
		publish_date: undefined,
		special_label: ''
	}
];

export const fullRelease: Release = {
	...release,
	secondary_types: ['Live', 'Compilation'],
	record_labels: [
		{ id: 'sample-label-1', name: 'Sample Records' },
		{ id: 'sample-label-2', name: 'Sample & Sons' }
	],
	first_release_date: { year: 2025, month: 6, day: 0 },
	artist_credits: manyArtists.slice(0, 2).map((credit, index) => ({
		...credit,
		join_phrase: index === 0 ? ' & ' : ''
	})),
	tags: [
		{ id: 'sample-tag-1', name: 'sample rock', source: 'TAG_SOURCE_MUSICBRAINZ' },
		{ id: 'sample-tag-2', name: 'sample pop', source: 'TAG_SOURCE_MANUAL' }
	],
	links: links.slice(0, 2),
	description,
	media: [medium],
	new_music: newMusicMentions,
	other_editions: [],
	musicbrainz: {
		release_group_id: '11111111-1111-4111-8111-111111111111',
		edition_id: '',
		recording_id: ''
	}
};
export const bareRelease: Release = {
	...fullRelease,
	id: 'sample-bare',
	type: 'RELEASE_TYPE_TRACK',
	secondary_types: [],
	record_labels: [],
	release_date: undefined,
	first_release_date: undefined,
	artist_credits: oneArtist,
	tags: [],
	links: [],
	description: undefined,
	new_music: [],
	media: []
};

export const user: UserSummary = {
	id: 'sample-user',
	username: 'sample',
	display_name: 'Sample User',
	picture_url: squareImage
};
export const longUser: UserSummary = { ...user, id: 'sample-long-user', display_name: longText };
export const profile: Profile = {
	...user,
	bio: 'I am a sample.\nI have two lines.',
	review_count: 1234,
	list_count: 5,
	follower_count: 1,
	following_count: 2345
};
export const bareProfile: Profile = {
	...profile,
	display_name: '',
	bio: '',
	picture_url: '',
	review_count: 0,
	list_count: 0,
	follower_count: 0,
	following_count: 0
};

export const markdown = [
	'# A heading',
	'A paragraph with **bold**, *italic*, `code`, ~~struck~~ text and [a link](https://example.com).',
	'* One\n* Two\n  * Inside two',
	'1. First\n2. Second',
	'> A quotation.',
	'```\nA block of code\n```',
	'---',
	longText
].join('\n\n');

export const review: Review = {
	id: 'sample-review',
	user,
	release,
	score: 84,
	text_markdown: 'A **sample** review.',
	created_at: day,
	updated_at: day
};
export const reviews: Record<string, Review> = {
	Normal: review,
	'Score 0, no text': { ...review, id: 'sample-review-0', score: 0, text_markdown: '' },
	'Score 100, edited': { ...review, id: 'sample-review-100', score: 100, updated_at: laterDay },
	'All of Markdown, long name': {
		...review,
		id: 'sample-review-long',
		user: longUser,
		text_markdown: markdown
	}
};

export const list: List = {
	id: 'sample-list',
	user,
	name: 'Sample list',
	description: 'Two lines\nof text.',
	cover_urls: [squareImage, wideImage, tallImage, squareImage],
	small_cover_urls: [squareImage, wideImage, tallImage, squareImage],
	item_count: 1200,
	created_at: day,
	updated_at: day
};
export const lists: Record<string, List> = {
	Normal: list,
	'One release, no text': {
		...list,
		id: 'sample-list-1',
		description: '',
		cover_urls: [squareImage],
		small_cover_urls: [squareImage],
		item_count: 1
	},
	'Empty list, long text': {
		...list,
		id: 'sample-list-0',
		cover_urls: [],
		small_cover_urls: [],
		name: longText,
		description: longText,
		item_count: 0
	}
};
export const listItems = (prefix: string): ListItem[] =>
	manyReleases.slice(0, 3).map((entry, index) => ({
		id: `${prefix}-${index + 1}`,
		position: index + 1,
		release: entry
	}));

export const spotifyTrack: SpotifyTrack = {
	title: 'Sample Track',
	url: 'https://example.com/track',
	duration: '215s',
	artists: [
		{ name: 'Sample Artist', url: 'https://example.com/artist' },
		{ name: 'Another Artist', url: 'https://example.com/another' }
	],
	album: {
		title: 'Sample Album',
		url: 'https://example.com/album',
		artists: [{ name: 'Sample Artist', url: 'https://example.com/artist' }],
		release_date: { year: 2026, month: 12, day: 1 },
		cover_url: squareImage
	}
};
export const spotifyTracks: Record<string, SpotifyTrack> = {
	Normal: spotifyTrack,
	'No album': { ...spotifyTrack, album: undefined },
	'No links': { title: 'A file on a computer', url: '', artists: [] },
	'Long text': { ...spotifyTrack, title: longText }
};

export const candidate: MetadataCandidate = {
	musicbrainz: {
		release_group_id: '11111111-1111-4111-8111-111111111111',
		edition_id: '',
		recording_id: ''
	},
	title: 'Sample Album',
	artist_credits: oneArtist,
	type: 'RELEASE_TYPE_ALBUM',
	release_date: { year: 2026, month: 12, day: 1 },
	cover_url: squareImage,
	confidence: 0.92,
	edition_note: ''
};
export const candidates: Record<string, MetadataCandidate> = {
	Normal: candidate,
	'One edition, missing image': {
		...candidate,
		musicbrainz: {
			release_group_id: '11111111-1111-4111-8111-111111111111',
			edition_id: '22222222-2222-4222-8222-222222222222',
			recording_id: ''
		},
		cover_url: '',
		confidence: 0
	},
	'Edition that was not found, long text': {
		...candidate,
		musicbrainz: {
			release_group_id: '33333333-3333-4333-8333-333333333333',
			edition_id: '',
			recording_id: ''
		},
		title: longText,
		artist_credits: manyArtists,
		edition_note: 'deluxe',
		confidence: 1
	}
};
export const foundArtists: MetadataArtist[] = [
	{ musicbrainz_id: 'sample-1', name: 'Sample Artist', disambiguation: '' },
	{ musicbrainz_id: 'sample-2', name: 'Another Artist', disambiguation: 'the drummer' }
];
export const editions: MetadataEdition[] = [
	{
		id: 'sample-edition-1',
		title: 'Sample Album',
		disambiguation: '',
		date: { year: 2026, month: 12, day: 1 },
		country: 'GB',
		status: 'Official',
		format: 'CD',
		track_count: 12
	},
	{
		id: 'sample-edition-2',
		title: 'Sample Album',
		disambiguation: 'deluxe',
		country: '',
		status: '',
		format: '2×Vinyl',
		track_count: 24
	}
];

export const pendingItem: PendingItem = {
	id: 'sample-pending',
	kind: 'PENDING_KIND_UNMATCHED_RELEASE',
	status: 'PENDING_STATUS_RETRYING',
	source: 'sample-magazine',
	link: 'https://example.com/review',
	original: {
		title: 'Sample Album LP',
		artists: ['Sample Artist', 'Another Artist'],
		type: 'RELEASE_TYPE_ALBUM',
		reference_date: { year: 2026, month: 12, day: 1 },
		review_markdown: 'An old review\nwith two lines.',
		tags: ['rock', 'pop']
	},
	release_id: '',
	retry_count: 3,
	next_retry_at: laterDay,
	created_at: day
};
export const pendingItems: Record<string, PendingItem> = {
	Retrying: pendingItem,
	'Escalated, missing cover': {
		...pendingItem,
		id: 'sample-pending-cover',
		kind: 'PENDING_KIND_MISSING_COVER',
		status: 'PENDING_STATUS_ESCALATED',
		original: undefined,
		release,
		release_id: release.id,
		next_retry_at: undefined
	},
	Resolved: { ...pendingItem, id: 'sample-pending-resolved', status: 'PENDING_STATUS_RESOLVED' },
	'Dismissed, no title': {
		...pendingItem,
		id: 'sample-pending-dismissed',
		status: 'PENDING_STATUS_DISMISSED',
		original: undefined
	}
};
export const pendingReview: PendingItem = {
	...pendingItem,
	id: 'sample-pending-review',
	kind: 'PENDING_KIND_REVIEW_WITHOUT_SCORE',
	release_id: release.id
};
export const attempts = [
	{ attempted_at: day, error: 'MusicBrainz has no clear match.' },
	{ attempted_at: laterDay, error: longText }
];

export const differences: FieldDifference[] = [
	{ field: 'title', stored: 'Sample Album', current: 'Sample Album (live)' },
	{ field: 'tags', stored: [], current: ['rock', 'pop'] },
	{ field: 'links', stored: links.slice(0, 1), current: links.slice(0, 2) }
];

export const covers: Cover[] = [
	{
		id: 'sample-cover-1',
		url: squareImage,
		source: 'COVER_SOURCE_COVER_ART_ARCHIVE',
		shown: true,
		created_at: day
	},
	{
		id: 'sample-cover-2',
		url: wideImage,
		source: 'COVER_SOURCE_ADMIN',
		shown: false,
		created_at: laterDay
	}
];

export const ingestStatus: IngestStatus = {
	retrying_count: 12,
	escalated_count: 3456,
	lag: [
		{ topic: 'sample.releases', messages: '0' },
		{ topic: 'sample.covers', messages: '12345' }
	],
	lag_unavailable: false,
	queues: [
		{
			kind: 'BACKGROUND_QUEUE_KIND_ARTIST_DETAILS',
			done: 1234,
			waiting: 0,
			retrying: 0,
			failed: 0
		},
		{
			kind: 'BACKGROUND_QUEUE_KIND_LABEL_DETAILS',
			done: 210,
			waiting: 12345,
			retrying: 3,
			failed: 1234,
			next_retry_at: day
		}
	],
	sources: [
		{ source: 'sample-magazine', releases: '1234' },
		{ source: 'another-magazine', releases: '5' }
	]
};

const failure: QueueFailure = {
	id: 'sample-failure',
	name: 'Sample Album',
	release_id: 'sample-release',
	artist_id: '',
	record_label_id: '',
	pending_item_id: '',
	error: 'the image cannot be read',
	failed_at: day
};
export const queueFailures: Record<string, QueueFailure> = {
	Release: failure,
	Artist: {
		...failure,
		id: 'sample-failure-artist',
		name: 'Sample Artist',
		release_id: '',
		artist_id: 'sample-1'
	},
	'Record label': {
		...failure,
		id: 'sample-failure-label',
		name: 'Sample Records',
		release_id: '',
		record_label_id: 'sample-label-1'
	},
	'Pending item, long text': {
		...failure,
		id: 'sample-failure-pending',
		name: `${longText} ${longWord}`,
		pending_item_id: 'sample-pending',
		error: `${longText} ${longWord}`
	},
	'No link, name or error': {
		...failure,
		id: 'sample-failure-bare',
		name: '',
		release_id: '',
		error: '',
		failed_at: undefined
	}
};

export const scrapeJobs: Record<string, ScrapeJob> = {
	Running: {
		id: 'sample-job-1',
		status: 'SCRAPE_JOB_STATUS_STARTED',
		pages: 2,
		published: '0',
		errors: '0',
		error: '',
		sources: [],
		started_at: day
	},
	Completed: {
		id: 'sample-job-2',
		status: 'SCRAPE_JOB_STATUS_COMPLETED',
		pages: 2,
		published: '1234',
		errors: '1',
		error: '',
		sources: [
			{ source: 'sample-magazine', published: '1234', failed_fetches: '0', error: '' },
			{ source: 'another-magazine', published: '0', failed_fetches: '3', error: longText }
		],
		started_at: day,
		finished_at: laterDay
	},
	Failed: {
		id: 'sample-job-3',
		status: 'SCRAPE_JOB_STATUS_FAILED',
		pages: 2,
		published: '0',
		errors: '12',
		error: 'The scraper stopped.',
		sources: [],
		started_at: day,
		finished_at: laterDay
	}
};

export const users: Record<string, User> = {
	Normal: { id: user.id, profile, admin: false, disabled: false, created_at: day },
	'Admin and disabled, long name': {
		id: longUser.id,
		profile: { ...profile, id: longUser.id, username: 'sample-long', display_name: longText },
		admin: true,
		disabled: true,
		created_at: day
	},
	'Sign-in blocked, no picture': {
		id: 'sample-blocked-user',
		profile: {
			...bareProfile,
			id: 'sample-blocked-user',
			username: 'blocked',
			display_name: 'Blocked'
		},
		admin: false,
		disabled: false,
		created_at: day,
		login_blocked_until: laterDay
	}
};

export const sessions: Session[] = [
	{ id: 'sample-session-1', created_at: day, last_used_at: laterDay, current: true },
	{ id: 'sample-session-2', created_at: day, last_used_at: day, current: false }
];

export const manySpotifyPlays = Array.from({ length: 24 }, (_, index) => ({
	track: { ...spotifyTrack, title: `Sample Track ${index + 1}` },
	played_at: new Date(Date.parse(day) - index * 240_000).toISOString()
}));

export const toListenReleases: ToListenRelease[] = manyReleases.slice(0, 8).map((entry, index) => ({
	release: { ...entry, id: `sample-to-listen-${index + 1}` },
	saved_at: day
}));

export const listenedReleases: ListenedRelease[] = manyReleases.map((entry, index) => ({
	release: { ...entry, id: `sample-listened-${index + 1}` },
	marked_at: day,
	reviewed: index % 3 === 1,
	marked: index % 3 !== 1
}));

export const sources = ingestStatus.sources.map(({ source }) => source);

export const fullArtist: Artist = {
	...artist,
	type: 'ARTIST_TYPE_GROUP',
	sort_name: 'Artist, Sample',
	country: 'GB',
	begin_date: { year: 1999, month: 0, day: 0 },
	ended: false,
	bio: description,
	links: links.slice(0, 2),
	musicbrainz_id: '44444444-4444-4444-8444-444444444444',
	image_credit: imageCredit
};
export const bareArtist: Artist = {
	...fullArtist,
	id: 'sample-bare-artist',
	image_url: '',
	image_credit: undefined,
	bio: undefined,
	links: []
};

export const follows: UserSummary[] = [
	user,
	{ ...longUser, picture_url: '' },
	...Array.from({ length: 10 }, (_, index) => ({
		...user,
		id: `sample-follow-${index + 1}`,
		username: `sample-${index + 1}`,
		display_name: `Sample User ${index + 1}`,
		picture_url: index % 2 === 0 ? '' : squareImage
	}))
];

export const activities: Record<string, Activity> = {
	'A review': { id: 'sample-activity-1', happened_at: day, review },
	'A review, long text': {
		id: 'sample-activity-2',
		happened_at: day,
		review: {
			...reviews['All of Markdown, long name'],
			release: releases['Long text, many artists']
		}
	},
	'A list': { id: 'sample-activity-3', happened_at: laterDay, list }
};

const rankedReviews = (name: string, score: number): Review[] =>
	manyReleases.slice(0, 3).map((entry, index) => ({
		...review,
		id: `sample-${name}-${index + 1}`,
		release: entry,
		score: score - index
	}));

export const statistics: Statistics = {
	review_count: 1234,
	average_score: 71.25,
	artist_count: 321,
	scores: Array.from({ length: 10 }, (_, index) => ({
		lowest_score: index * 10,
		highest_score: index === 9 ? 100 : index * 10 + 9,
		review_count: index * 27
	})),
	review_months: Array.from({ length: 12 }, (_, index) => ({
		period: index + 1,
		review_count: index % 4 === 3 ? 0 : 1000 + index,
		average_score: index % 4 === 3 ? 0 : 60 + index
	})),
	release_decades: [
		{ period: 1990, review_count: 12, average_score: 100 },
		{ period: 2020, review_count: 1222, average_score: 70.5 }
	],
	tags: [tag, longTag].map((entry, index) => ({
		tag: entry,
		review_count: 20 - index,
		average_score: 80 - index
	})),
	record_labels: [labels[1], longLabel].map((entry, index) => ({
		record_label: entry,
		review_count: 12 - index,
		average_score: 85 - index
	})),
	artists: [artist, artists['Long text']].map((entry, index) => ({
		artist: { ...entry, id: `sample-top-${index}` },
		review_count: 9 - index,
		average_score: 90 - index
	})),
	highest_reviews: rankedReviews('highest', 100),
	lowest_reviews: rankedReviews('lowest', 2),
	years: [2026, 2025, 1999]
};
export const emptyStatistics: Statistics = {
	review_count: 0,
	artist_count: 0,
	scores: [],
	review_months: [],
	release_decades: [],
	tags: [],
	record_labels: [],
	artists: [],
	highest_reviews: [],
	lowest_reviews: [],
	years: statistics.years
};
