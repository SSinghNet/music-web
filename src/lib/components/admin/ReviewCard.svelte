<script lang="ts">
	import { resolve } from '$app/paths';
	import { creditText } from '#lib/api/admin.ts';
	import type { Review } from '#lib/api/library.ts';
	import { ArtistCredits } from '#lib/components/catalog/index.ts';
	import ReviewDates from '#lib/components/library/ReviewDates.svelte';
	import ReviewExcerpt from '#lib/components/library/ReviewExcerpt.svelte';
	import { Image } from '#lib/components/ui/index.ts';
	import { smallCover } from '#lib/covers.ts';
	import { formatNumber } from '#lib/format.ts';
	import RemoveReview from './RemoveReview.svelte';

	let { review, onremoved }: { review: Review; onremoved: () => unknown } = $props();

	const release = $derived(review.release);
	const user = $derived(review.user);
	const reviewer = $derived(user?.display_name || user?.username || '');
	const about = $derived(
		[
			release ? `${release.title} (${creditText(release.artist_credits)})` : 'a release',
			reviewer && `by ${reviewer}`
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<article class="review-card">
	<div class="cover">
		<Image src={release ? smallCover(release) : ''} alt="" size="cover" />
	</div>
	<div class="about">
		{#if release}
			<a class="title" href={resolve('/releases/[id]', { id: release.id })}>{release.title}</a>
			<div class="artists"><ArtistCredits credits={release.artist_credits} /></div>
		{/if}
		<div class="facts">
			<strong>Score: {formatNumber(review.score)}</strong>
			{#if user}
				<a href={resolve('/admin/users/[id]', { id: user.id })}>{reviewer}</a>
			{/if}
			<ReviewDates {review} />
		</div>
		<ReviewExcerpt {review} />
		<a
			class="read"
			href={resolve('/reviews/[id]', { id: review.id })}
			aria-label="See review of {about}"
		>
			See review
		</a>
	</div>
	<RemoveReview reviewId={review.id} {about} {onremoved} />
</article>

<style>
	.review-card {
		display: flex;
		align-items: start;
		gap: var(--space-medium);
	}

	.cover {
		--cover-size: var(--admin-thumbnail-size);

		flex: none;
		border-radius: var(--card-radius);
		background: var(--sleeve-backdrop);
		font-size: var(--card-tags-font-size);
		overflow: hidden;
	}

	.about {
		display: grid;
		flex: 1;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: calc(var(--space-small) / 2);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.title {
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
	}

	.title,
	.artists :global(a) {
		color: var(--color-text);
		text-decoration: none;
	}

	@media (hover: hover) {
		.title:hover,
		.artists :global(a:hover) {
			text-decoration: underline;
		}
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.facts strong {
		color: var(--color-text);
	}

	.read {
		padding-block: calc(var(--space-small) / 4);
		font-size: var(--font-size-small);
	}
</style>
