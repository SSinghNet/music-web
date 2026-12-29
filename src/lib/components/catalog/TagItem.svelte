<script lang="ts">
	import type { Tag } from '#lib/api/catalog.ts';
	import CountedItem from './CountedItem.svelte';
	import TagLink from './TagLink.svelte';

	let { tag }: { tag: Tag } = $props();
</script>

<CountedItem count={tag.release_count}><TagLink {tag} /></CountedItem>
