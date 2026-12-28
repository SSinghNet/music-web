<script lang="ts">
	import type { NewMusicItem } from '#lib/api/catalog.ts';
	import { Badge, ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay } from '#lib/format.ts';
	import ReleaseCard from './ReleaseCard.svelte';

	let { item }: { item: NewMusicItem } = $props();
</script>

{#if item.release}
	<ReleaseCard release={item.release}>
		<div class="found">
			{#if item.special_label}<Badge>{item.special_label}</Badge>{/if}
			<ExternalLink href={item.link}>{item.source}</ExternalLink>
			<div class="date">{formatDay(item.publish_date)}</div>
		</div>
	</ReleaseCard>
{/if}

<style>
	.found {
		display: grid;
		justify-items: start;
		gap: calc(var(--space-small) / 2);
	}

	.date {
		color: var(--color-text-muted);
	}
</style>
