<script lang="ts">
	import type { Tag } from '#lib/api/catalog.ts';
	import { formatNumber } from '#lib/format.ts';
	import TagLink from './TagLink.svelte';

	let { tag }: { tag: Tag } = $props();

	const releases = $derived(tag.release_count === 1 ? 'release' : 'releases');
</script>

<div class="tag-item">
	<TagLink {tag} />
	<span class="count" title="{formatNumber(tag.release_count)} {releases}">
		{formatNumber(tag.release_count)}<span class="unit"> {releases}</span>
	</span>
</div>

<style>
	.tag-item {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-medium);
		border-block-end: var(--row-border);
	}

	.tag-item :global(a) {
		flex: 1;
		min-inline-size: 0;
		padding-block: var(--space-small);
		color: var(--color-text);
		overflow-wrap: anywhere;
		text-decoration: none;
	}

	.tag-item :global(a:hover) {
		text-decoration: underline;
	}

	.tag-item :global(a:focus-visible) {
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
