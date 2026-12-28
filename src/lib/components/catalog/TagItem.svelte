<script lang="ts">
	import type { Tag } from '#lib/api/catalog.ts';
	import { formatNumber } from '#lib/format.ts';
	import TagLink from './TagLink.svelte';

	let { tag }: { tag: Tag } = $props();
</script>

<TagLink {tag} /> ({formatNumber(tag.release_count)})
