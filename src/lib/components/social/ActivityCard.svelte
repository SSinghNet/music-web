<script lang="ts">
	import type { Activity } from '#lib/api/social.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ListCard, ReviewSummary } from '#lib/components/library/index.ts';
	import { formatLocalDay } from '#lib/format.ts';

	let { activity }: { activity: Activity } = $props();
</script>

{#if activity.review?.release}
	<ReleaseCard release={activity.review.release} average={false}>
		<ReviewSummary review={activity.review} named />
	</ReleaseCard>
{:else if activity.list}
	<div>{formatLocalDay(activity.happened_at)}</div>
	<ListCard list={activity.list} />
{/if}
