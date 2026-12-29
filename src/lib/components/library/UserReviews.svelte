<script lang="ts">
	import { untrack } from 'svelte';
	import { listUserReviews } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	let { userId }: { userId: string } = $props();

	const reviews = keep(
		untrack(() => `user reviews ${userId}`),
		() => new Pager((page) => listUserReviews(userId, page))
	);
</script>

<PagedCollection pager={reviews} label="Reviews" blank="card">
	{#snippet item(review)}
		{#if review.release}
			<ReleaseCard release={review.release} {review} onchange={reviews.reload} />
		{/if}
	{/snippet}
</PagedCollection>
