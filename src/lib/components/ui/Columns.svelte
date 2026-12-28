<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="columns">{@render children()}</div>

<style>
	.columns {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(var(--column-min-width), 100%), 1fr));
		align-items: start;
		gap: var(--space-large);
	}

	.columns > :global(*) {
		min-inline-size: 0;
	}
</style>
