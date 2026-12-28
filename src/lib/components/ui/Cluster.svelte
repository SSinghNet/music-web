<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		children: Snippet;
		as?: string;
	};

	let { children, as = 'div' }: Props = $props();
</script>

<svelte:element this={as} class="cluster">{@render children()}</svelte:element>

<style>
	.cluster {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-small);
	}
</style>
