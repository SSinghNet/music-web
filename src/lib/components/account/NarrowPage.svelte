<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Stack } from '#lib/components/ui/index.ts';

	let { children }: { children: Snippet } = $props();
</script>

<div class="narrow-page"><Stack>{@render children()}</Stack></div>

<style>
	.narrow-page {
		max-inline-size: var(--narrow-page-width);
		margin-inline: auto;
	}
</style>
