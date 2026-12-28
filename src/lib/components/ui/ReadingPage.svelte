<script lang="ts">
	import type { Snippet } from 'svelte';

	let { narrow = false, children }: { narrow?: boolean; children: Snippet } = $props();
</script>

<div class={['page', { narrow }]}>{@render children()}</div>

<style>
	.page {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--review-text-gap);
		max-inline-size: var(--review-page-width);
		margin-inline: auto;
	}

	.narrow {
		max-inline-size: var(--form-page-width);
	}

	.page > :global(.breadcrumbs + *) {
		margin-block-start: calc(-1 * var(--review-text-gap));
	}
</style>
