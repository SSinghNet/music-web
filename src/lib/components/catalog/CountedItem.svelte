<script lang="ts">
	import type { Snippet } from 'svelte';
	import { formatNumber } from '#lib/format.ts';

	let { count, children }: { count: number; children: Snippet } = $props();

	const releases = $derived(count === 1 ? 'release' : 'releases');
</script>

<div class="counted-item">
	{@render children()}
	<span class="count" title="{formatNumber(count)} {releases}">
		{formatNumber(count)}<span class="unit"> {releases}</span>
	</span>
</div>

<style>
	.counted-item {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-medium);
		border-block-end: var(--row-border);
	}

	.counted-item :global(a) {
		flex: 1;
		min-inline-size: 0;
		padding-block: var(--row-link-padding);
		color: var(--color-text);
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	@media (hover: hover) {
		.counted-item :global(a:hover) {
			text-decoration: underline;
		}
	}

	.counted-item :global(a:focus-visible) {
		outline-color: var(--color-text);
		outline-offset: -2px;
	}

	.count {
		position: relative;
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}

	.unit {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		overflow: hidden;
		white-space: nowrap;
	}
</style>
