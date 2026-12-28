<script lang="ts">
	import type { NewMusicItem } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay, formatShortDay } from '#lib/format.ts';
	import ReleaseCard from './ReleaseCard.svelte';

	let { item }: { item: NewMusicItem } = $props();
</script>

{#if item.release}
	<ReleaseCard release={item.release}>
		{#snippet top()}
			<div class={['found', { special: item.special_label }]}>
				<span class="source">
					<ExternalLink href={item.link}>{item.source}</ExternalLink>
				</span>
				{#if item.special_label}<strong>{item.special_label}</strong>{/if}
				{#if item.publish_date}
					<time datetime={item.publish_date} title={formatDay(item.publish_date)}>
						{formatShortDay(item.publish_date)}
					</time>
				{/if}
			</div>
		{/snippet}
	</ReleaseCard>
{/if}

<style>
	.found {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--space-small);
		padding: var(--space-small) var(--card-padding);
		border-block-end: var(--card-border);
		font-size: var(--font-size-small);
	}

	.special {
		border-block-end-color: var(--badge-background);
		background: var(--badge-background);
		color: var(--badge-text);
	}

	.found strong {
		font-weight: var(--font-weight-strong);
	}

	.source :global(a) {
		color: inherit;
		text-decoration: none;
	}

	.source :global(a:hover) {
		text-decoration: underline;
	}

	.found time {
		margin-inline-start: auto;
	}
</style>
