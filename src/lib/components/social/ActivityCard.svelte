<script lang="ts">
	import type { Activity } from '#lib/api/social.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ListCard, UserLink } from '#lib/components/library/index.ts';
	import { formatLocalDay } from '#lib/format.ts';

	let { activity }: { activity: Activity } = $props();
</script>

{#if activity.review?.release}
	<ReleaseCard release={activity.review.release} review={activity.review}>
		{#if activity.review.user}<UserLink user={activity.review.user} />{/if}
		{activity.review.text_markdown.trim() ? 'reviewed this' : 'scored this'}
		<div>{formatLocalDay(activity.happened_at)}</div>
	</ReleaseCard>
{:else if activity.list}
	<div>{formatLocalDay(activity.happened_at)}</div>
	<ListCard list={activity.list} />
{/if}
