<script lang="ts">
	import { BlankText } from '#lib/components/ui/index.ts';

	const usualTracks = 6;
</script>

<div class="blank-tracks blank-group">
	{#each { length: usualTracks }, index (index)}
		<div class="track"><BlankText size="long" /></div>
	{/each}
</div>

<style>
	.track {
		border-block-end: var(--row-border);
		padding-block: var(--row-padding);
	}
</style>
