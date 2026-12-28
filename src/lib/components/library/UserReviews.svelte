<script lang="ts">
	import { listUserReviews } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewText from './ReviewText.svelte';

	let { userId }: { userId: string } = $props();

	const reviews = new Pager((token) => listUserReviews(userId, token));
</script>

<PagedCollection pager={reviews} label="Reviews">
	{#snippet item(review)}
		{#if review.release}
			<ReleaseCard release={review.release}>
				<div>Score in this review: {review.score}</div>
				<ReviewDates {review} />
				<ReviewText markdown={review.text_markdown} />
			</ReleaseCard>
		{/if}
	{/snippet}
</PagedCollection>
