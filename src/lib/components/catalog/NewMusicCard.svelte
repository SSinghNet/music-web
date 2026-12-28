<script lang="ts">
	import type { NewMusicItem } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay, formatShortDay } from '#lib/format.ts';
	import ReleaseCard from './ReleaseCard.svelte';

	let { item }: { item: NewMusicItem } = $props();

	const colorName = $derived(item.source.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
</script>

{#if item.release}
	<ReleaseCard release={item.release} ribbon={item.special_label}>
		{#snippet top()}
			<div class="found">
				<span
					class="source"
					style:background="var(--source-{colorName}-background, var(--source-other-background))"
				>
					<ExternalLink href={item.link}>{item.source}</ExternalLink>
				</span>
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
		align-items: end;
		justify-content: space-between;
		gap: calc(var(--space-small) / 2);
		padding-inline: var(--space-small);
		font-size: var(--found-font-size);
	}

	.source {
		border-radius: var(--card-radius) var(--card-radius) 0 0;
		padding: var(--found-padding-block) var(--found-padding-inline);
		color: var(--color-text);
	}

	.source :global(a) {
		color: inherit;
		text-decoration: none;
	}

	.source :global(a:hover) {
		text-decoration: underline;
	}

	time {
		padding-block: var(--found-padding-block);
		color: var(--color-text-muted);
		white-space: nowrap;
	}
</style>
