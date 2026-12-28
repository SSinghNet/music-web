<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		children: Snippet;
	};

	let { children }: Props = $props();
</script>

<dl class="facts">{@render children()}</dl>

<style>
	.facts {
		display: grid;
		grid-template-columns: fit-content(50%) minmax(0, 1fr);
		align-items: baseline;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		margin: 0;
	}
</style>
