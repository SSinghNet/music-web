<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { getStatistics } from '#lib/api/social.ts';
	import { TagLink } from '#lib/components/catalog/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Fact, FactList, Message, NavLinks, Stack } from '#lib/components/ui/index.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import RankedReviews from './RankedReviews.svelte';
	import StatisticsTable from './StatisticsTable.svelte';

	type Props = { userId: string; username: string; year: number | undefined };

	let { userId, username, year }: Props = $props();

	const statistics = keep(
		untrack(() => `statistics ${userId} ${year}`),
		() => new Resource(() => getStatistics(userId, year))
	);
	const allTime = $derived(resolve('/users/[username]/statistics', { username }));
</script>

<Stack>
	<p>These statistics come from reviews only. Listened marks are private and are not counted.</p>
	<Loaded resource={statistics}>
		{#snippet children(found)}
			<NavLinks
				label="Period"
				links={[
					{ href: allTime, name: 'All time', current: year === undefined },
					...found.years.map((offered) => ({
						href: `${allTime}?year=${offered}`,
						name: String(offered),
						current: offered === year
					}))
				]}
			/>
			{#if found.review_count === 0}
				<Message>{year === undefined ? 'No reviews yet.' : `No reviews in ${year}.`}</Message>
			{:else}
				<FactList>
					<Fact term="Reviews">{formatNumber(found.review_count)}</Fact>
					<Fact term="Artists">{formatNumber(found.artist_count)}</Fact>
					{#if found.average_score !== undefined}
						<Fact term="Average score">{formatNumber(found.average_score)}</Fact>
					{/if}
				</FactList>
				<StatisticsTable caption="Scores" heading="Score" rows={found.scores}>
					{#snippet name({ lowest_score, highest_score })}
						{lowest_score} to {highest_score}
					{/snippet}
				</StatisticsTable>
				<StatisticsTable caption="Months" heading="Month" rows={found.review_months}>
					{#snippet name({ period })}
						{formatDate({ year: year ?? 0, month: period, day: 0 })}
					{/snippet}
				</StatisticsTable>
				<StatisticsTable caption="Release decades" heading="Decade" rows={found.release_decades}>
					{#snippet name({ period })}{period}s{/snippet}
				</StatisticsTable>
				<StatisticsTable caption="Top tags" heading="Tag" rows={found.tags}>
					{#snippet name({ tag })}{#if tag}<TagLink {tag} />{/if}{/snippet}
				</StatisticsTable>
				<StatisticsTable caption="Top artists" heading="Artist" rows={found.artists}>
					{#snippet name({ artist })}
						{#if artist}<a href={resolve('/artists/[id]', { id: artist.id })}>{artist.name}</a>{/if}
					{/snippet}
				</StatisticsTable>
				<RankedReviews title="Highest scores" reviews={found.highest_reviews} />
				<RankedReviews title="Lowest scores" reviews={found.lowest_reviews} />
			{/if}
		{/snippet}
	</Loaded>
</Stack>
