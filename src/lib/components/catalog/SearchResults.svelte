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
	import {
		BlankItems,
		BlankTabs,
		BlankText,
		Message,
		NavLinks,
		Pending,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import ArtistCollection from './ArtistCollection.svelte';
	import RecordLabelCollection from './RecordLabelCollection.svelte';
	import ReleaseCard from './ReleaseCard.svelte';
	import TagCollection from './TagCollection.svelte';

	let { results }: { results: Found } = $props();

	const kinds: { kind: keyof Found; name: string }[] = [
		{ kind: 'releases', name: 'Releases' },
		{ kind: 'artists', name: 'Artists' },
		{ kind: 'labels', name: 'Labels' },
		{ kind: 'tags', name: 'Tags' },
		{ kind: 'lists', name: 'Lists' }
	];

	const next = $derived(
		kinds.findIndex(({ kind }) => !results[kind].started && !results[kind].error)
	);
	const waiting = $derived(next >= 0);
	const shown = $derived(
		(waiting ? kinds.slice(0, next) : kinds).filter(
			({ kind }) => results[kind].items.length > 0 || results[kind].error
		)
	);
</script>

<Stack>
	{#if shown.length > 0}
		<div class="kinds">
			<NavLinks
				label="Search results"
				links={shown.map(({ kind, name }) => ({
					href: `#${kind}`,
					name: results[kind].error ? name : `${name} (${formatNumber(results[kind].total)})`,
					current: false
				}))}
			/>
		</div>
	{/if}
	<div class="search-results">
		{#each shown as { kind, name } (kind)}
			<div id={kind}>
				<Section title={name}>
					{#if kind === 'releases'}
						<PagedCollection pager={results.releases} label="Releases">
							{#snippet item(release)}<ReleaseCard {release} />{/snippet}
						</PagedCollection>
					{:else if kind === 'artists'}
						<ArtistCollection pager={results.artists} />
					{:else if kind === 'labels'}
						<RecordLabelCollection pager={results.labels} />
					{:else if kind === 'tags'}
						<TagCollection pager={results.tags} />
					{:else}
						<PagedCollection pager={results.lists} label="Lists">
							{#snippet item(list)}<ListCard {list} />{/snippet}
						</PagedCollection>
					{/if}
				</Section>
			</div>
		{/each}
		{#if waiting}
			{#key next}
				<Pending tall={shown.length === 0}>
					<Stack>
						{#if shown.length === 0}<BlankTabs count={3} />{/if}
						<Section title={kinds[next].name}><Stack><BlankText /><BlankItems /></Stack></Section>
					</Stack>
				</Pending>
			{/key}
		{/if}
	</div>
	<Message>{!waiting && shown.length === 0 ? 'Nothing found.' : ''}</Message>
</Stack>

<style>
	.kinds {
		min-inline-size: 0;
		overflow: auto hidden;
		scrollbar-width: none;
	}

	.kinds :global(.cluster) {
		flex-wrap: nowrap;
	}

	.search-results {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
	}

	.search-results > div {
		min-inline-size: 0;
	}
</style>
