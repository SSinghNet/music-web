import { render, screen } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';
import { client } from '#lib/api/client.ts';
import ChartEntries from './ChartEntries.svelte';
import { chartChoices, siteCharts, userCharts, yearOptions } from './charts.ts';

const release = { id: 'release-1', title: 'Winter', artist_credits: [], average_score: 72.5 };
const asked: unknown[] = [];

function answer(entry: object) {
	asked.length = 0;
	const entries = [{ rank: 3, release, ...entry }, { rank: 4 }];
	const data = { years: [2020], entries, next_page_token: '', total_size: 1 };
	vi.spyOn(client, 'GET').mockImplementation((async (
		path: string,
		{ params }: { params: object }
	) => {
		asked.push([path, params]);
		return { data, response: new Response() };
	}) as never);
}

const facts = () => screen.getAllByRole('term').map((term) => term.parentElement?.textContent);

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

it('shows the average and the number of scores in the charts of everyone', async () => {
	answer({ average_score: 72.5, review_count: 1234 });
	expect(await siteCharts.years('CHART_KIND_TRACK')).toEqual([2020]);
	render(ChartEntries, { source: siteCharts, kind: 'CHART_KIND_TRACK', year: 2020 });
	expect(await screen.findByRole('link', { name: 'Winter' })).toBeInTheDocument();
	expect(facts()).toEqual(['Average 72.5', 'Scores 1,234']);
	expect(asked).toEqual([
		['/v1/chart-years', { query: { kind: 'CHART_KIND_TRACK' } }],
		['/v1/charts', { query: { kind: 'CHART_KIND_TRACK', year: 2020, page: 1 } }]
	]);
});

it("shows a user's score and the average in the charts of a user", async () => {
	answer({ score: 90 });
	const source = userCharts('user-1');
	expect(await source.years('CHART_KIND_ALBUM')).toEqual([2020]);
	render(ChartEntries, { source, kind: 'CHART_KIND_ALBUM', year: 2020 });
	expect(await screen.findByRole('link', { name: 'Winter' })).toBeInTheDocument();
	expect(facts()).toEqual(['Theirs 90', 'Average 72.5']);
	expect(asked).toEqual([
		[
			'/v1/users/{user_id}/chart-years',
			{ path: { user_id: 'user-1' }, query: { kind: 'CHART_KIND_ALBUM' } }
		],
		[
			'/v1/users/{user_id}/charts',
			{ path: { user_id: 'user-1' }, query: { kind: 'CHART_KIND_ALBUM', year: 2020, page: 1 } }
		]
	]);
});

it('reads the chart choices from the address', () => {
	expect(chartChoices(new URLSearchParams('kind=track&year=1997'))).toEqual({
		kind: 'track',
		year: '1997'
	});
});

it('ignores choices that are not valid', () => {
	for (const query of ['', 'kind=toString&year=0', 'kind=ep&year=20267', 'year=-1']) {
		expect(chartChoices(new URLSearchParams(query))).toEqual({ kind: 'album', year: '' });
	}
});

it('gives only the charts of everyone an opening year, the current local one', () => {
	vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 59, 59) });
	expect(siteCharts.openingYear?.()).toBe(2026);
	vi.setSystemTime(new Date(2027, 0, 1));
	expect(siteCharts.openingYear?.()).toBe(2027);
	expect(userCharts('user-1').openingYear).toBeUndefined();
});

it('offers the years from newest to oldest, with the chosen ones in their place', () => {
	const values = (years: number[], chosen: string[]) =>
		yearOptions(years, chosen).map(({ value }) => value);
	expect(values([2026, 1997], ['2027', '2027'])).toEqual(['2027', '2026', '1997']);
	expect(values([2026, 1997], ['2027', '2020'])).toEqual(['2027', '2026', '2020', '1997']);
	expect(values([], ['', '1950'])).toEqual(['1950']);
});
