<script lang="ts">
	import type { NewMusicItem } from '#lib/api/catalog.ts';
	import { Badge, ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay } from '#lib/format.ts';
	import ReleaseCard from './ReleaseCard.svelte';

	let { item }: { item: NewMusicItem } = $props();
</script>

{#if item.release}
	<ReleaseCard release={item.release}>
		{#if item.special_label}<div><Badge>{item.special_label}</Badge></div>{/if}
		<div>
			<ExternalLink href={item.link}>{item.source}</ExternalLink>, {formatDay(item.publish_date)}
		</div>
	</ReleaseCard>
{/if}
