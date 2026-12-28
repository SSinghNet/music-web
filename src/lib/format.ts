import type { PartialDate } from '#lib/api/catalog.ts';

const language = 'en';

export function formatDate(
	date: PartialDate | undefined,
	month: 'long' | 'short' = 'long'
): string {
	if (!date?.year) return '';
	const at = new Date(0);
	at.setUTCFullYear(date.year, (date.month || 1) - 1, date.day || 1);
	return new Intl.DateTimeFormat(language, {
		timeZone: 'UTC',
		year: 'numeric',
		month: date.month ? month : undefined,
		day: date.month && date.day ? 'numeric' : undefined
	}).format(at);
}

export function formatDay(timestamp: string | undefined): string {
	if (!timestamp) return '';
	return new Intl.DateTimeFormat(language, { timeZone: 'UTC', dateStyle: 'long' }).format(
		new Date(timestamp)
	);
}

export function formatShortDay(timestamp: string | undefined): string {
	if (!timestamp) return '';
	return new Intl.DateTimeFormat(language, {
		timeZone: 'UTC',
		month: 'short',
		day: 'numeric'
	}).format(new Date(timestamp));
}

export function formatLocalDay(timestamp: string | undefined): string {
	if (!timestamp) return '';
	return new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(new Date(timestamp));
}

export function formatDuration(duration: string | undefined): string {
	const total = Math.round(Number.parseFloat(duration ?? ''));
	if (!(total > 0)) return '';
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const pad = (part: number) => String(part).padStart(2, '0');
	const seconds = pad(total % 60);
	return hours > 0 ? `${hours}:${pad(minutes)}:${seconds}` : `${minutes}:${seconds}`;
}

export function formatNumber(value: number | string): string {
	return new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Number(value));
}

const momentFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export function formatMoment(timestamp: string | undefined): string {
	return timestamp ? momentFormat.format(new Date(timestamp)) : '';
}
