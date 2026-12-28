import type { ChartKind } from '#lib/api/library.ts';

const kinds: Record<string, { api: ChartKind; label: string }> = {
	album: { api: 'CHART_KIND_ALBUM', label: 'Albums' },
	track: { api: 'CHART_KIND_TRACK', label: 'Tracks' }
};

export type ChartChoices = { kind: string; year: string };

export const chartKinds = Object.entries(kinds).map(([value, { label }]) => ({ value, label }));

export function chartKind(kind: string): ChartKind {
	return kinds[kind].api;
}

export function chartChoices(params: URLSearchParams): ChartChoices {
	const kind = params.get('kind') ?? '';
	const year = params.get('year') ?? '';
	return {
		kind: Object.hasOwn(kinds, kind) ? kind : 'album',
		year: /^\d{1,4}$/.test(year) && Number(year) > 0 ? String(Number(year)) : ''
	};
}
