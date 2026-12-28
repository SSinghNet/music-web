<script lang="ts">
	import type { Tag } from '#lib/api/catalog.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import TagItem from './TagItem.svelte';

	let { pager }: { pager: Pager<Tag> } = $props();
</script>

<div class="tags">
	<PagedCollection {pager} label="Tags">
		{#snippet item(tag)}<TagItem {tag} />{/snippet}
	</PagedCollection>
</div>

<style>
	.tags {
		--collection-item-size: var(--tag-item-size);
	}

	.tags :global(.collection) {
		gap: 0 var(--space-large);
	}
</style>
