<script lang="ts">
	import type { Snippet } from 'svelte';

	let { aside, children }: { aside?: Snippet; children: Snippet } = $props();
</script>

<div class="title-bar">
	<div class="title">{@render children()}</div>
	{@render aside?.()}
</div>

<style>
	.title-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-small) var(--space-medium);
	}

	.title {
		min-inline-size: 0;
	}

	.title > :global(.heading) {
		margin-block: 0;
	}
</style>
