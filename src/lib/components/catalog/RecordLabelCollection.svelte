<script lang="ts">
	import type { RecordLabel } from '#lib/api/catalog.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import CountedCollection from './CountedCollection.svelte';
	import RecordLabelItem from './RecordLabelItem.svelte';

	let { pager }: { pager: Pager<RecordLabel> } = $props();
</script>

<CountedCollection {pager} label="Labels">
	{#snippet item(label)}<RecordLabelItem {label} />{/snippet}
</CountedCollection>
