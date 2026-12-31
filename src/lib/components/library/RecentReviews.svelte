<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Review } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import type { Pager } from '#lib/state/pager.svelte.ts';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewExcerpt from './ReviewExcerpt.svelte';
	import UserLink from './UserLink.svelte';

	let { pager }: { pager: Pager<Review> } = $props();

	const about = ({ release, user }: Review) =>
		`See review of ${release?.title} by ${user?.display_name || user?.username}`;
</script>

<PagedCollection {pager} label="Reviews" blank="card">
	{#snippet item(review)}
		{#if review.release}
			<ReleaseCard release={review.release} {review} onchange={pager.reload}>
				{#if review.user}<div class="reviewer"><UserLink user={review.user} /></div>{/if}
				<div class="dates"><ReviewDates {review} /></div>
				<ReviewExcerpt {review} />
				<a href={resolve('/reviews/[id]', { id: review.id })} aria-label={about(review)}>
					See review
				</a>
			</ReleaseCard>
		{/if}
	{/snippet}
	{#snippet empty()}<p>There are no reviews yet.</p>{/snippet}
</PagedCollection>

<style>
	.reviewer :global(a) {
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	@media (hover: hover) {
		.reviewer :global(a:hover) {
			text-decoration: underline;
		}
	}

	.dates {
		color: var(--card-text-muted);
	}
</style>
