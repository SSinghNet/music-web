<script lang="ts">
	import { untrack } from 'svelte';
	import { listUserReviews } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { ReloadablePager } from './reloadable-pager.svelte.ts';

	let { userId }: { userId: string } = $props();

	const reviews = keep(
		untrack(() => `user reviews ${userId}`),
		() => new ReloadablePager((token) => listUserReviews(userId, token))
	);

	const own = $derived(session.profile?.id === userId);
</script>

<PagedCollection pager={reviews} label="Reviews">
	{#snippet item(review)}
		{#if review.release}
			<ReleaseCard
				release={review.release}
				{review}
				myScore={own ? review.score : undefined}
				onchange={reviews.reload}
			/>
		{/if}
	{/snippet}
</PagedCollection>
