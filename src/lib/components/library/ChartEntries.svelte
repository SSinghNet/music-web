<script lang="ts">
	import { untrack } from 'svelte';
	import { listChart, type ChartKind } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	import Place from './Place.svelte';

	let { userId, kind, year }: { userId: string; kind: ChartKind; year: number } = $props();

	const entries = keep(
		untrack(() => `chart ${userId} ${kind} ${year}`),
		() => new Pager((page) => listChart(userId, kind, year, page))
	);

	const own = $derived(session.profile?.id === userId);
</script>

<PagedCollection pager={entries} label="Chart" blank="card">
	{#snippet item(entry)}
		{#if entry.release}
			<ReleaseCard release={entry.release} theirScore={own ? undefined : entry.score}>
				<Place term="Rank" value={entry.rank} />
			</ReleaseCard>
		{/if}
	{/snippet}
</PagedCollection>
