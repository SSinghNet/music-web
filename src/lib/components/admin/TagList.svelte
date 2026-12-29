<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { searchTags } from '#lib/api/catalog.ts';
	import { listSortedTags } from '#lib/api/library.ts';
	import { tagSort } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { query, sort = 'name' }: { query: string; sort?: string } = $props();

	const searched = untrack(() => query);
	const order = untrack(() => tagSort(sort));
	const tags = keep(
		`admin tags ${order} ${searched}`,
		() => new Pager((page) => (searched ? searchTags(searched, page) : listSortedTags(order, page)))
	);
</script>

<PagedCollection pager={tags} label="Tags">
	{#snippet item(tag)}
		<div class="tag">
			<a href={resolve('/admin/tags/[id]', { id: tag.id })}>{tag.name}</a>
			<span class="count">{formatNumber(tag.release_count)}</span>
		</div>
	{/snippet}
</PagedCollection>

<style>
	.tag {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-small);
		border-block-end: var(--row-border);
		padding-block-end: var(--row-padding);
	}

	a {
		min-inline-size: 0;
		color: var(--color-text);
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	@media (hover: hover) {
		a:hover {
			text-decoration: underline;
		}
	}

	.count {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}
</style>
