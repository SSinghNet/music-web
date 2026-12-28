<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		level: 1 | 2 | 3 | 4;
		children: Snippet;
	};

	let { level, children }: Props = $props();
</script>

<svelte:element this={`h${level}`} class="heading">{@render children()}</svelte:element>

<style>
	.heading {
		font-family: var(--font-family-heading);
	}
</style>
