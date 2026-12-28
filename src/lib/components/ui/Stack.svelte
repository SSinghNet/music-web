<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		children: Snippet;
		as?: string;
	};

	let { children, as = 'div' }: Props = $props();
</script>

<svelte:element this={as} class="stack">{@render children()}</svelte:element>

<style>
	.stack {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--space-medium);
	}

	.stack > :global(*) {
		margin-block: 0;
	}
</style>
