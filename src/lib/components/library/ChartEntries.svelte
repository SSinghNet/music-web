<script lang="ts">
	import { untrack } from 'svelte';
	import { listChart, type ChartKind } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { userId, kind, year }: { userId: string; kind: ChartKind; year: number } = $props();

	const entries = keep(
		untrack(() => `chart ${userId} ${kind} ${year}`),
		() => new Pager((token) => listChart(userId, kind, year, token))
	);
</script>

<PagedCollection pager={entries} label="Chart">
	{#snippet item(entry)}
		{#if entry.release}
			<ReleaseCard release={entry.release}>
				<div>Rank: {entry.rank}</div>
				<div>Score in this chart: {entry.score}</div>
			</ReleaseCard>
		{/if}
	{/snippet}
</PagedCollection>
