<script lang="ts">
	import { resolve } from '$app/paths';
	import { getStatistics } from '#lib/api/social.ts';
	import { RecordLabelLink, TagLink } from '#lib/components/catalog/index.ts';
	import { FilterForm, Loaded } from '#lib/components/shared/index.ts';
	import { Figures, Message, Section, Select } from '#lib/components/ui/index.ts';
	import { formatDate } from '#lib/format.ts';
	import { withChosen } from '#lib/filters.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import BlankStatistics from './BlankStatistics.svelte';
	import RankedReviews from './RankedReviews.svelte';
	import StatisticsTable from './StatisticsTable.svelte';

	const allTime = 'all';

	type Props = { userId: string; year: number | undefined };

	let { userId, year }: Props = $props();

	const statistics = $derived(
		keep(`statistics ${userId} ${year}`, () => {
			const asked = year;
			return new Resource(() => getStatistics(userId, asked));
		})
	);

	let years = $state.raw<number[]>([]);
	let period = $derived(String(year ?? allTime));

	const periods = $derived([
		{ value: allTime, label: 'All time' },
		...withChosen(years.map(String), year === undefined ? [] : [String(year)])
	]);

	$effect(() => {
		if (statistics.value) years = statistics.value.years;
	});
</script>

<Section title={year === undefined ? 'Statistics' : `Year in review: ${year}`}>
	{#snippet aside()}
		{#if years.length > 0 || statistics.loading}
			<div class="period">
				<FilterForm label="Choose a period">
					{#snippet children(apply)}
						<Select
							label="Period"
							name="year"
							inline
							options={periods}
							bind:value={period}
							onchange={apply}
						/>
					{/snippet}
				</FilterForm>
			</div>
		{/if}
	{/snippet}
	<div class="statistics">
		<Loaded resource={statistics}>
			{#snippet waiting()}<BlankStatistics />{/snippet}
			{#snippet children(found)}
				{#if found.review_count === 0}
					<Message>{year === undefined ? 'No reviews yet.' : `No reviews in ${year}.`}</Message>
				{:else}
					<Figures
						figures={[
							{ name: 'Reviews', value: found.review_count },
							{ name: 'Artists', value: found.artist_count },
							...(found.average_score === undefined
								? []
								: [{ name: 'Average score', value: found.average_score }])
						]}
					/>
					<div class="tables">
						<StatisticsTable caption="Scores" heading="Score" rows={found.scores}>
							{#snippet name({ lowest_score, highest_score })}
								{lowest_score} to {highest_score}
							{/snippet}
						</StatisticsTable>
						<StatisticsTable
							caption="Months"
							heading="Month"
							rows={year === undefined ? [] : found.review_months}
						>
							{#snippet name({ period })}
								{formatDate({ year: year ?? 0, month: period, day: 0 })}
							{/snippet}
						</StatisticsTable>
						<StatisticsTable
							caption="Release decades"
							heading="Decade"
							rows={found.release_decades}
						>
							{#snippet name({ period })}{period}s{/snippet}
						</StatisticsTable>
						<StatisticsTable caption="Top tags" heading="Tag" rows={found.tags}>
							{#snippet name({ tag })}{#if tag}<TagLink {tag} />{/if}{/snippet}
						</StatisticsTable>
						<StatisticsTable caption="Top labels" heading="Label" rows={found.record_labels}>
							{#snippet name({ record_label })}
								{#if record_label}<RecordLabelLink label={record_label} />{/if}
							{/snippet}
						</StatisticsTable>
						<StatisticsTable caption="Top artists" heading="Artist" rows={found.artists}>
							{#snippet name({ artist })}
								{#if artist}<a href={resolve('/artists/[id]', { id: artist.id })}>
										{artist.name}
									</a>{/if}
							{/snippet}
						</StatisticsTable>
					</div>
					<RankedReviews title="Highest scores" reviews={found.highest_reviews} />
					<RankedReviews title="Lowest scores" reviews={found.lowest_reviews} />
				{/if}
			{/snippet}
		</Loaded>
		{#if !statistics.loading}
			<p class="note">
				These statistics come from reviews only. Listened marks are private and are not counted.
			</p>
		{/if}
	</div>
</Section>

<style>
	.period {
		flex: none;
		margin-inline-start: var(--space-medium);
	}

	.statistics {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}

	.tables {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(var(--table-min-width), 100%), 1fr));
		align-items: start;
		gap: var(--section-gap) var(--column-gap);
	}

	.note {
		margin: 0;
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
