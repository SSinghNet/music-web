<script lang="ts">
	import { untrack } from 'svelte';
	import { listUserReviews } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewText from './ReviewText.svelte';

	let { userId }: { userId: string } = $props();

	const reviews = keep(
		untrack(() => `user reviews ${userId}`),
		() => new Pager((token) => listUserReviews(userId, token))
	);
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
