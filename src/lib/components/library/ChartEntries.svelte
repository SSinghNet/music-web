<script lang="ts">
	import { untrack } from 'svelte';
	import type { ChartKind } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	import type { ChartSource } from './charts.ts';
	import Place from './Place.svelte';

	let { source, kind, year }: { source: ChartSource; kind: ChartKind; year: number } = $props();

	const entries = keep(
		untrack(() => `chart ${source.key} ${kind} ${year}`),
		() => new Pager((page) => source.entries(kind, year, page))
	);

	const own = $derived(source.userId !== undefined && session.profile?.id === source.userId);
</script>

<PagedCollection pager={entries} label="Chart" blank="card">
	{#snippet item(entry)}
		<ReleaseCard
			release={entry.release}
			theirScore={own ? undefined : entry.score}
			scoreCount={entry.review_count}
		>
			<Place term="Rank" value={entry.rank} />
		</ReleaseCard>
	{/snippet}
</PagedCollection>
