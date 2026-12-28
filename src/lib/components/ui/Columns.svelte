<script lang="ts">
	import type { Snippet } from 'svelte';

	let { side, children }: { side: Snippet; children: Snippet } = $props();
</script>

<div class="columns">
	<div class="main">{@render children()}</div>
	<div class="side">{@render side()}</div>
</div>

<style>
	.columns {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--section-gap) var(--column-gap);
		padding-block-start: var(--space-small);
	}

	.main,
	.side {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--section-gap);
		min-inline-size: 0;
	}

	.side:empty {
		display: none;
	}

	.main {
		flex: 999 1 min(var(--main-min-width), 100%);
	}

	.side {
		flex: 1 1 min(var(--side-width), 100%);
	}
</style>
