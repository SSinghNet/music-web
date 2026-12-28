<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { Review } from '#lib/api/library.ts';
	import { formatNumber } from '#lib/format.ts';
	import ReviewDates from './ReviewDates.svelte';
	import UserLink from './UserLink.svelte';

	let { review, children }: { review: Review; children?: Snippet } = $props();

	const reviewer = $derived(review.user?.display_name || review.user?.username);
	const action = $derived(review.text_markdown ? 'Read review' : 'View score');
</script>

<article class="review-entry">
	<span class="score"><span class="term">Score</span> {formatNumber(review.score)}</span>
	<div class="about">
		{#if review.user}<div class="reviewer"><UserLink user={review.user} /></div>{/if}
		<div class="dates"><ReviewDates {review} /></div>
	</div>
	<a
		href={resolve('/reviews/[id]', { id: review.id })}
		aria-label={reviewer ? `${action} by ${reviewer}` : undefined}
	>
		{action}
	</a>
	{#if children}<div class="more">{@render children()}</div>{/if}
</article>

<style>
	.review-entry {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-small) var(--space-medium);
	}

	.score {
		min-inline-size: 3ch;
		font-size: var(--review-score-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
	}

	.term {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		overflow: hidden;
	}

	.about {
		flex: 1 1 var(--review-about-min-width);
		min-inline-size: 0;
	}

	.reviewer :global(a) {
		color: var(--color-text);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	.reviewer :global(a:hover) {
		text-decoration: underline;
	}

	.dates {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.more {
		flex-basis: 100%;
	}

	.more:empty {
		display: none;
	}
</style>
