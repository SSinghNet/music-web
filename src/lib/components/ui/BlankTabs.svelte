<script lang="ts">
	import BlankText from './BlankText.svelte';

	let { count }: { count: number } = $props();
</script>

<div class="blank-tabs blank-group">
	{#each { length: count }, index (index)}<span><BlankText size="short" /></span>{/each}
</div>

<style>
	.blank-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--tab-gap);
		border-block-end: var(--row-border);
		font-size: var(--font-size-small);
	}

	span {
		padding-block: var(--tab-padding);
	}
</style>
