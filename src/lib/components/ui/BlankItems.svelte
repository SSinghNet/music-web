<script lang="ts">
	import BlankItem, { type BlankKind } from './BlankItem.svelte';
	import Collection from './Collection.svelte';

	let { kind = 'card', count = 12 }: { kind?: BlankKind; count?: number } = $props();
</script>

<div class="blank-group">
	<Collection items={[...Array(count).keys()]} key={String} rows={kind === 'review'}>
		{#snippet item()}<BlankItem {kind} />{/snippet}
	</Collection>
</div>

<style>
	.blank-group > :global(.collection) {
		margin-block: 0;
	}
</style>
