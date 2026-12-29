<script lang="ts">
	import type { RecordLabel } from '#lib/api/catalog.ts';
	import CountedItem from './CountedItem.svelte';
	import RecordLabelLink from './RecordLabelLink.svelte';

	let { label }: { label: RecordLabel } = $props();
</script>

<CountedItem count={label.release_count}><RecordLabelLink {label} /></CountedItem>
