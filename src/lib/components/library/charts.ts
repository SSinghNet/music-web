import type { Page } from '#lib/api/catalog.ts';
import {
	listChart,
	listChartYears,
	listUserChart,
	listUserChartYears,
	type ChartEntry,
	type ChartKind
} from '#lib/api/library.ts';
import { withChosen } from '#lib/filters.ts';

export type ChartSource = {
	key: string;
	userId?: string;
	openingYear?: () => number;
	years: (kind: ChartKind) => Promise<number[]>;
	entries: (kind: ChartKind, year: number, page: number) => Promise<Page<ChartEntry>>;
};

export const siteCharts: ChartSource = {
	key: 'everyone',
	openingYear: () => new Date().getFullYear(),
	years: listChartYears,
	entries: listChart
};

export const userCharts = (userId: string): ChartSource => ({
	key: userId,
	userId,
	years: (kind) => listUserChartYears(userId, kind),
	entries: (kind, year, page) => listUserChart(userId, kind, year, page)
});

const kinds: Record<string, { api: ChartKind; label: string }> = {
	album: { api: 'CHART_KIND_ALBUM', label: 'Albums' },
	track: { api: 'CHART_KIND_TRACK', label: 'Tracks' }
};

export type ChartChoices = { kind: string; year: string };

export const chartKinds = Object.entries(kinds).map(([value, { label }]) => ({ value, label }));

export function chartKind(kind: string): ChartKind {
	return kinds[kind].api;
}

export function yearOptions(years: number[], chosen: string[]) {
	return withChosen(years.map(String), chosen.filter(Boolean)).sort(
		(a, b) => Number(b.value) - Number(a.value)
	);
}

export function chartChoices(params: URLSearchParams): ChartChoices {
	const kind = params.get('kind') ?? '';
	const year = params.get('year') ?? '';
	return {
		kind: Object.hasOwn(kinds, kind) ? kind : 'album',
		year: /^\d{1,4}$/.test(year) && Number(year) > 0 ? String(Number(year)) : ''
	};
}
