import type { paths } from '#lib/api/schema.d.ts';
import * as data from './sample-data.ts';

type Reads = {
	[P in keyof paths as paths[P]['get'] extends object ? P : never]: paths[P]['get'];
};
type Answer<Read> = Read extends {
	responses: { 200: { content: { 'application/json': infer Body } } };
}
	? Body
	: never;
type Asked = { id: string; empty: boolean; query: URLSearchParams };

export const emptyId = 'sample-empty';
export const failingId = 'sample-failing';
export const waitingId = 'sample-waiting';
export const markedId = 'sample-marked';
export const savedId = 'sample-saved';

const answers: { [P in keyof Reads]?: (asked: Asked) => Answer<Reads[P]> } = {
	'/v1/me': () => ({
		profile: data.profile,
		admin: false,
		listened_count: data.listenedReleases.length
	}),
	'/v1/me/listened': (asked) => paged('releases', data.listenedReleases, asked, 6),
	'/v1/me/to-listen': (asked) => paged('releases', data.toListenReleases, asked, 6),
	'/v1/me/lists': (asked) =>
		paged(
			'lists',
			Object.values(data.lists).map((list, index) => ({
				list,
				item_id:
					index === 0 && asked.query.get('release_id') === data.release.id ? 'sample-in-list' : ''
			})),
			asked
		),
	'/v1/me/release-states': ({ query }) => {
		const release_id = query.get('release_ids') ?? '';
		const marked = release_id === markedId;
		const review = marked || release_id === data.release.id ? data.review : undefined;
		const to_listen_at = release_id === savedId ? data.review.created_at : undefined;
		return {
			states: [{ release_id, listened_at: review?.created_at, review, marked, to_listen_at }]
		};
	},
	'/v1/me/following/{user_id}': ({ id }) => ({
		following: id === data.user.id,
		followed_by: id === data.user.id
	}),
	'/v1/me/sessions': (asked) => paged('sessions', data.sessions, asked),
	'/v1/me/spotify': () => ({ available: true, linked: true, linked_at: data.review.created_at }),
	'/v1/me/spotify/plays': () => ({
		now_playing: { track: data.spotifyTrack, playing: true, progress: '65s' },
		recent: data.manySpotifyPlays
	}),

	'/v1/users/{user_id}/reviews': (asked) => paged('reviews', Object.values(data.reviews), asked),
	'/v1/users/{user_id}/lists': (asked) => paged('lists', Object.values(data.lists), asked, 2),
	'/v1/users/{user_id}/followers': (asked) => paged('users', data.follows, asked, 6),
	'/v1/users/{user_id}/following': (asked) => paged('users', data.follows.slice(0, 2), asked),
	'/v1/users/{user_id}/statistics': ({ empty, query }) => {
		if (empty || query.get('year') === '1999') return data.emptyStatistics;
		return query.has('year') ? { ...data.statistics, review_count: 123 } : data.statistics;
	},
	'/v1/users/{user_id}/chart-years': ({ empty }) => ({ years: empty ? [] : [2026, 2025, 1999] }),
	'/v1/users/{user_id}/charts': (asked) =>
		paged(
			'entries',
			data.manyReleases.map((release, index) => ({ rank: index + 1, release, score: 100 - index })),
			asked,
			6
		),
	'/v1/reviews': (asked) => paged('reviews', Object.values(data.reviews), asked),
	'/v1/chart-years': () => ({ years: [2026, 2025, 1999] }),
	'/v1/charts': (asked) =>
		paged(
			'entries',
			data.manyReleases.slice(0, 3).map((release, index) => ({
				rank: index + 1,
				release: { ...release, average_score: 90 - index },
				average_score: 90 - index,
				review_count: 12 - index
			})),
			asked
		),
	'/v1/lists/{list_id}/items': (asked) => paged('items', data.listItems('sample-item'), asked),
	'/v1/releases/{release_id}/reviews': (asked) =>
		paged('reviews', Object.values(data.reviews), asked),

	'/v1/releases/{id}': () => ({ release: data.fullRelease }),
	'/v1/artists/{id}': () => ({ artist: data.fullArtist }),
	'/v1/admin/artists/{id}/edits': () => ({ fields: ['ARTIST_FIELD_BIO'] }),
	'/v1/tags': (asked) => paged('tags', data.tags, asked, 6),
	'/v1/tags/{id}': () => ({ tag: data.tag }),
	'/v1/record-labels/{id}': () => ({
		record_label: data.describedLabel,
		details: data.describedLabel.details
	}),
	'/v1/search': ({ query }) => {
		const text = (query.get('q') ?? '').toLowerCase();
		const type = query.get('types');
		const found = <T extends { name: string }>(wanted: string, items: T[]) =>
			type === wanted ? items.filter(({ name }) => name.toLowerCase().includes(text)) : [];
		const artists = found('SEARCH_TYPE_ARTIST', [data.artist]);
		const tags = found('SEARCH_TYPE_TAG', [data.tag, ...data.tags]);
		const labels = found('SEARCH_TYPE_RECORD_LABEL', data.labels);
		return {
			releases: [],
			artists,
			tags,
			lists: [],
			record_labels: labels,
			next_page_token: '',
			total_releases: 0,
			total_artists: artists.length,
			total_tags: tags.length,
			total_lists: 0,
			total_record_labels: labels.length
		};
	},

	'/v1/admin/ingest': () => data.ingestStatus,
	'/v1/admin/queue-failures': (asked) =>
		paged(
			'failures',
			asked.query.get('kind') === 'BACKGROUND_QUEUE_KIND_COVERS'
				? []
				: Object.values(data.queueFailures),
			asked,
			3
		),
	'/v1/admin/scrape-jobs': (asked) => paged('jobs', Object.values(data.scrapeJobs), asked),
	'/v1/admin/reviews': (asked) =>
		paged('reviews', asked.query.get('q') === emptyId ? [] : Object.values(data.reviews), asked, 3),
	'/v1/admin/metadata/search': ({ query }) => {
		const empty = query.get('q') === emptyId;
		const artists = query.get('type') === 'METADATA_SEARCH_TYPE_ARTIST';
		return {
			releases: empty || artists ? [] : Object.values(data.candidates),
			artists: empty ? [] : data.foundArtists,
			next_page_token: ''
		};
	},
	'/v1/admin/metadata/release-groups/{id}/editions': ({ empty }) => ({
		editions: empty ? [] : data.editions
	}),
	'/v1/admin/pending': (asked) => paged('items', Object.values(data.pendingItems), asked, 3),
	'/v1/admin/pending/filters': () => ({ sources: data.sources }),
	'/v1/admin/pending/{id}': ({ id }) => ({
		item: Object.values(data.pendingItems).find((item) => item.id === id) ?? data.pendingItem,
		attempts: data.attempts,
		candidates: [],
		candidates_unavailable: false
	}),
	'/v1/admin/pending/{id}/candidates': ({ empty }) => ({
		candidates: empty ? [] : Object.values(data.candidates)
	}),
	'/v1/admin/releases/{release_id}/covers': ({ empty }) => ({ covers: empty ? [] : data.covers }),
	'/v1/admin/releases/{release_id}/metadata-diff': ({ empty }) => ({
		differences: empty ? [] : data.differences
	}),
	'/v1/admin/users/{id}': () => ({ user: data.users.Normal }),
	'/v1/admin/users': (asked) => paged('users', Object.values(data.users), asked)
};

const routes = Object.entries(answers)
	.map(([path, answer]) => ({
		pattern: new RegExp(`${path.replace(/\{\w+\}/g, '([^/]+)')}$`),
		parameters: path.split('{').length,
		answer: answer as (asked: Asked) => unknown
	}))
	.sort((one, other) => one.parameters - other.parameters);

export function sampleAnswer({ pathname, searchParams }: URL): Promise<Response> | undefined {
	for (const { pattern, answer } of routes) {
		const found = pattern.exec(pathname);
		if (!found) continue;
		const id = found[1] ?? '';
		if (id === waitingId) return new Promise(() => {});
		if (id === failingId) return Promise.resolve(new Response(null, { status: 503 }));
		const body = answer({ id, empty: id === emptyId, query: searchParams });
		return Promise.resolve(Response.json(body));
	}
	return undefined;
}

function paged<Name extends string, T>(
	name: Name,
	items: T[],
	{ empty, query }: Asked,
	size = items.length
) {
	const all = empty ? [] : items;
	const rows = Math.max(size, Number(query.get('page_size') ?? ''));
	const page = Number(query.get('page') ?? 1);
	const start = Number(query.get('page_token') ?? (page - 1) * rows);
	const end = start + rows;
	return {
		[name]: all.slice(start, end),
		next_page_token: end < all.length ? String(end) : '',
		total_size: all.length
	} as Record<Name, T[]> & { next_page_token: string; total_size: number };
}
