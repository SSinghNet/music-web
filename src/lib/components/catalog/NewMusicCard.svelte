<script lang="ts">
	import type { NewMusicItem } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay, formatShortDay } from '#lib/format.ts';
	import { rememberRelease } from '#lib/state/known-releases.ts';
	import ReleaseCard from './ReleaseCard.svelte';
	import { sourceColor } from './source-color.ts';

	let { item }: { item: NewMusicItem } = $props();

	$effect(() => {
		if (item.release) rememberRelease(item.release, [item]);
	});
</script>

{#if item.release}
	<ReleaseCard release={item.release} ribbon={item.special_label}>
		{#snippet top()}
			<div class="found">
				<span class="source" style:background={sourceColor(item.source)}>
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

	@media (hover: hover) {
		.source :global(a:hover) {
			text-decoration: underline;
		}
	}

	time {
		padding-block: var(--found-padding-block);
		color: var(--color-text-muted);
		white-space: nowrap;
	}
</style>
