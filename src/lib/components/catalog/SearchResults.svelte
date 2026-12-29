<script lang="ts" module>
	import type { ArtistSummary, RecordLabel, ReleaseSummary, Tag } from '#lib/api/catalog.ts';
	import type { List } from '#lib/api/library.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';

	export type Found = {
		releases: Pager<ReleaseSummary>;
		artists: Pager<ArtistSummary>;
		labels: Pager<RecordLabel>;
		tags: Pager<Tag>;
		lists: Pager<List>;
	};
</script>

<script lang="ts">
	import ListCard from '#lib/components/library/ListCard.svelte';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Section, Waiting } from '#lib/components/ui/index.ts';
	import ArtistCollection from './ArtistCollection.svelte';
	import RecordLabelCollection from './RecordLabelCollection.svelte';
	import ReleaseCard from './ReleaseCard.svelte';
	import TagCollection from './TagCollection.svelte';

	let { results }: { results: Found } = $props();

	const all = $derived(Object.values(results));
	const waiting = $derived(all.some(({ started, error }) => !started && !error));
	const nothing = $derived(!waiting && !all.some(shown));

	function shown({ items, error }: { items: unknown[]; error?: Error }): boolean {
		return items.length > 0 || error !== undefined;
	}
</script>

<div class="search-results">
	{#if shown(results.releases)}
		<Section title="Releases">
			<PagedCollection pager={results.releases} label="Releases">
				{#snippet item(release)}<ReleaseCard {release} />{/snippet}
			</PagedCollection>
		</Section>
	{/if}
	{#if shown(results.artists)}
		<Section title="Artists"><ArtistCollection pager={results.artists} /></Section>
	{/if}
	{#if shown(results.labels)}
		<Section title="Labels"><RecordLabelCollection pager={results.labels} /></Section>
	{/if}
	{#if shown(results.tags)}
		<Section title="Tags"><TagCollection pager={results.tags} /></Section>
	{/if}
	{#if shown(results.lists)}
		<Section title="Lists">
			<PagedCollection pager={results.lists} label="Lists">
				{#snippet item(list)}<ListCard {list} />{/snippet}
			</PagedCollection>
		</Section>
	{/if}
	<Waiting active={waiting} />
	<Message>{nothing ? 'Nothing found.' : ''}</Message>
</div>

<style>
	.search-results {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}
</style>
