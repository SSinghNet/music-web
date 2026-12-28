import { creditText } from '#lib/api/admin.ts';
import type {
	PendingFilters,
	PendingItem,
	PendingKind,
	PendingStatus
} from '#lib/api/admin-pending.ts';
import type { PartialDate } from '#lib/api/catalog.ts';

const kinds: Record<string, { api: PendingKind; label: string }> = {
	unmatched: { api: 'PENDING_KIND_UNMATCHED_RELEASE', label: 'Unmatched release' },
	cover: { api: 'PENDING_KIND_MISSING_COVER', label: 'Missing cover' },
	score: { api: 'PENDING_KIND_REVIEW_WITHOUT_SCORE', label: 'Review without a score' }
};

const statuses: Record<string, { api: PendingStatus; label: string }> = {
	retrying: { api: 'PENDING_STATUS_RETRYING', label: 'Retrying' },
	escalated: { api: 'PENDING_STATUS_ESCALATED', label: 'Escalated' },
	resolved: { api: 'PENDING_STATUS_RESOLVED', label: 'Resolved' },
	dismissed: { api: 'PENDING_STATUS_DISMISSED', label: 'Dismissed' }
};

const options = (choices: Record<string, { label: string }>) =>
	Object.entries(choices).map(([value, { label }]) => ({ value, label }));

export const kindOptions = options(kinds);
export const statusOptions = options(statuses);

export function kindLabel(kind: PendingKind): string {
	return Object.values(kinds).find(({ api }) => api === kind)?.label ?? 'Unknown';
}

export function statusLabel(status: PendingStatus): string {
	return Object.values(statuses).find(({ api }) => api === status)?.label ?? 'Unknown';
}

export type PendingChoices = {
	query: string;
	kinds: string[];
	statuses: string[];
	sources: string[];
	from: string;
	to: string;
};

export function pendingChoices(params: URLSearchParams): PendingChoices {
	return {
		query: params.get('q')?.trim() ?? '',
		kinds: known(params.getAll('kind'), kinds),
		statuses: known(params.getAll('status'), statuses),
		sources: [...new Set(params.getAll('source').filter(Boolean))],
		from: day(params.get('from')),
		to: day(params.get('to'))
	};
}

export function pendingFilters(choices: PendingChoices): PendingFilters {
	return {
		q: choices.query,
		kinds: choices.kinds.map((kind) => kinds[kind].api),
		statuses: choices.statuses.map((status) => statuses[status].api),
		sources: choices.sources,
		from: dateParts(choices.from),
		to: dateParts(choices.to)
	};
}

export function isOpen(item: PendingItem): boolean {
	return item.status === 'PENDING_STATUS_RETRYING' || item.status === 'PENDING_STATUS_ESCALATED';
}

export function isDismissed(item: PendingItem): boolean {
	return item.status === 'PENDING_STATUS_DISMISSED';
}

export function needsScore(item: PendingItem): boolean {
	const { original, kind } = item;
	return (
		kind === 'PENDING_KIND_REVIEW_WITHOUT_SCORE' ||
		(Boolean(original?.review_markdown) && original?.score === undefined)
	);
}

export function pendingTitle(item: PendingItem): string {
	return item.original?.title || item.release?.title || 'No title';
}

export function pendingArtists(item: PendingItem): string {
	const { original, release } = item;
	return original?.artists.join(', ') || creditText(release?.artist_credits ?? []);
}

function known(values: string[], choices: Record<string, unknown>): string[] {
	return [...new Set(values)].filter((value) => Object.hasOwn(choices, value));
}

function day(raw: string | null): string {
	if (raw === null || !/^\d{4}-\d{2}-\d{2}$/.test(raw) || raw.startsWith('0000')) return '';
	const at = new Date(`${raw}T00:00:00Z`);
	return !Number.isNaN(at.getTime()) && at.toISOString().startsWith(raw) ? raw : '';
}

function dateParts(text: string): PartialDate | undefined {
	if (!text) return undefined;
	const [year, month, dayOfMonth] = text.split('-').map(Number);
	return { year, month, day: dayOfMonth };
}
