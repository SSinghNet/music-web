<script lang="ts">
	import type { Tag } from '#lib/api/catalog.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import CountedCollection from './CountedCollection.svelte';
	import TagItem from './TagItem.svelte';

	let { pager }: { pager: Pager<Tag> } = $props();
</script>

<CountedCollection {pager} label="Tags">
	{#snippet item(tag)}<TagItem {tag} />{/snippet}
</CountedCollection>
