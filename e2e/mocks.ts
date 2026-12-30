import type { Page } from '@playwright/test';

export const long = 'Donaudampfschifffahrtsgesellschaft'.repeat(8);

export function answersWith(text: string, image = '') {
	const user = { id: 'user-1', username: 'ann', display_name: text, picture_url: '' };
	const credit = { artist_id: 'artist-1', name: text, join_phrase: '' };
	const release = {
		id: 'release-1',
		title: text,
		artist_credits: [credit],
		type: 'RELEASE_TYPE_ALBUM',
		secondary_types: [text],
		record_labels: [
			{ id: 'label-1', name: text },
			{ id: 'label-2', name: text }
		],
		disambiguation: text,
		edition_note: '',
		cover_url: image,
		tags: [{ id: 'tag-1', name: text, source: 'TAG_SOURCE_MANUAL' }],
		links: [{ type: text, url: `https://${'a.'.repeat(50)}example.com` }],
		media: [1, 2].map((position) => ({
			position,
			format: text,
			title: text,
			tracks: [{ position: 1, number: 'A1', title: text, artist_credits: [credit] }]
		})),
		other_editions: [],
		new_music: [
			{
				id: 'mention-1',
				source: text,
				link: 'https://example.com',
				publish_date: '2026-12-01T00:00:00Z',
				special_label: text
			}
		]
	};
	const review = {
		id: 'review-1',
		user,
		release,
		score: 90,
		text_markdown: `${text}\n\n\`${text}\`\n\n    ${text}`,
		created_at: '2026-12-01T10:00:00Z',
		updated_at: '2026-12-01T10:00:00Z'
	};
	const artist = { id: 'artist-1', name: text, disambiguation: text, image_url: image, links: [] };
	const tag = { id: 'tag-1', name: text, release_count: 3 };
	const list = {
		id: 'list-1',
		user,
		name: text,
		description: text,
		item_count: 1,
		cover_urls: image ? [image] : []
	};
	const statistics = {
		review_count: 2,
		average_score: 72.5,
		artist_count: 1,
		scores: [{ lowest_score: 90, highest_score: 100, review_count: 2 }],
		review_months: [{ period: 12, review_count: 2, average_score: 72.5 }],
		release_decades: [{ period: 1990, review_count: 2, average_score: 72.5 }],
		tags: [{ tag, review_count: 2, average_score: 72.5 }],
		record_labels: [
			{
				record_label: { ...tag, id: 'label-1' },
				review_count: 2,
				average_score: 72.5
			}
		],
		artists: [{ artist, review_count: 1, average_score: 95 }],
		highest_reviews: [review],
		lowest_reviews: [review],
		years: [2026]
	};
	const everything = {
		release,
		artist: { ...artist, country: 'IS' },
		tag,
		record_label: { ...tag, id: 'label-1' },
		details: {
			musicbrainz_id: 'mb-label-1',
			country: 'GB',
			begin_date: { year: 1983, month: 0, day: 0 },
			ended: true,
			links: [{ type: 'official site', url: 'https://example.com' }],
			parents: [
				{ id: 'label-2', name: text },
				{ id: '', name: text }
			],
			description: {
				text: 'A label from London.',
				source_url: 'https://example.com/label',
				license: 'CC BY-SA 4.0'
			}
		},
		list,
		profile: { ...user, bio: text, review_count: 1, list_count: 1 },
		releases: [release],
		artists: [artist],
		tags: [tag],
		record_labels: [{ ...tag, id: 'label-1' }],
		lists: [list],
		review,
		reviews: [review],
		items: [{ id: 'item-1', release, position: 1, source: text, link: 'https://example.com' }],
		entries: [{ release, rank: 1, score: 90 }],
		years: [2026],
		users: [user],
		sources: [text],
		special_labels: [text],
		next_page_token: '',
		total_size: 1
	};

	const at = '2026-12-01T10:00:00Z';
	const pending = {
		id: 'pending-1',
		kind: 'PENDING_KIND_UNMATCHED_RELEASE',
		status: 'PENDING_STATUS_ESCALATED',
		source: text,
		link: 'https://example.com/winter',
		original: {
			title: text,
			artists: [text],
			type: 'RELEASE_TYPE_ALBUM',
			review_markdown: text,
			tags: [text]
		},
		release_id: '',
		retry_count: 3,
		created_at: at
	};
	const musicbrainz = {
		release_group_id: '11111111-1111-4111-8111-111111111111',
		edition_id: '',
		recording_id: ''
	};
	const spotifyTrack = {
		title: text,
		url: 'https://open.spotify.com/track/1',
		duration: '200s',
		artists: [{ name: text, url: 'https://open.spotify.com/artist/1' }],
		album: { title: text, url: 'https://open.spotify.com/album/1', artists: [], cover_url: image }
	};
	const account = { profile: everything.profile, admin: false, disabled: false, created_at: at };
	const signedInAnswers: Record<string, object> = {
		'/v1/auth/refresh': {
			tokens: {
				access_token: 'access',
				access_token_expires_at: '2099-01-01T00:00:00Z',
				refresh_token: ''
			}
		},
		'/v1/me': { profile: everything.profile, admin: true, listened_count: 1 },
		'/v1/me/feed': {
			activities: [
				{ id: 'activity-1', happened_at: at, review },
				{ id: 'activity-2', happened_at: at, list }
			],
			next_page_token: ''
		},
		'/v1/me/listened': {
			releases: [{ release, listened_at: at, reviewed: true }],
			next_page_token: '',
			total_size: 1
		},
		'/v1/me/to-listen': {
			releases: [{ release, saved_at: at }],
			next_page_token: '',
			total_size: 1
		},
		'/v1/me/release-states': {
			states: [{ release_id: 'release-1', listened_at: at, marked: true, review }]
		},
		'/v1/me/lists': { lists: [{ list, item_id: 'item-1' }], next_page_token: '', total_size: 1 },
		'/v1/me/sessions': {
			sessions: [{ id: 'session-1', created_at: at, last_used_at: at, current: true }],
			next_page_token: '',
			total_size: 1
		},
		'/v1/me/spotify': { available: true, linked: true, linked_at: at },
		'/v1/me/spotify/plays': { recent: [{ track: spotifyTrack, played_at: at }] },
		'/v1/admin/ingest': {
			lag: [{ topic: text, messages: '4' }],
			sources: [{ source: text, releases: '5' }],
			retrying_count: 2,
			escalated_count: 3,
			lag_unavailable: false,
			queues: [
				{
					kind: 'BACKGROUND_QUEUE_KIND_COVERS',
					done: 5,
					waiting: 1,
					retrying: 1,
					failed: 2,
					next_retry_at: at
				}
			]
		},
		'/v1/admin/queue-failures': {
			failures: [
				{
					id: 'failure-1',
					name: text,
					release_id: 'release-1',
					artist_id: '',
					record_label_id: '',
					pending_item_id: '',
					error: text,
					failed_at: at
				}
			],
			next_page_token: '',
			total_size: 1
		},
		'/v1/admin/scrape-jobs': { jobs: [], next_page_token: '', total_size: 0 },
		'/v1/admin/pending': { items: [pending], next_page_token: '', total_size: 1 },
		'/v1/admin/pending/filters': { sources: [text] },
		'/v1/admin/pending/pending-1': {
			item: pending,
			attempts: [{ attempted_at: at, error: text }],
			candidates: [],
			candidates_unavailable: false
		},
		'/v1/releases/release-1': { release: { ...release, musicbrainz } },
		'/v1/admin/releases/release-1/covers': { covers: [] },
		'/v1/admin/artists/artist-1/edits': { fields: ['ARTIST_FIELD_BIO'] },
		'/v1/admin/reviews': { reviews: [review], next_page_token: '', total_size: 1 },
		'/v1/admin/metadata/search': {
			releases: [{ ...release, musicbrainz, confidence: 1 }],
			artists: [{ musicbrainz_id: 'mb-1', name: text, disambiguation: text }],
			next_page_token: ''
		},
		'/v1/admin/users': { users: [account], next_page_token: '', total_size: 1 },
		'/v1/admin/users/user-1': { user: account }
	};

	return { everything, signedInAnswers, statistics };
}

type Options = { signedIn?: boolean; text?: string; image?: string };

export async function mock(page: Page, { signedIn = false, text = long, image }: Options = {}) {
	const { everything, signedInAnswers, statistics } = answersWith(text, image);
	if (signedIn) {
		await page.addInitScript(() => localStorage.setItem('signed-in-user', 'user-1'));
	}
	await page.route('**/v1/**', (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname.endsWith('/statistics')) return route.fulfill({ json: statistics });
		return route.fulfill({ json: (signedIn && signedInAnswers[pathname]) || everything });
	});
}
