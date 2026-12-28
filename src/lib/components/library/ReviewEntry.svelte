<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { Review } from '#lib/api/library.ts';
	import { formatNumber } from '#lib/format.ts';
	import { plainText } from '#lib/markdown.ts';
	import ReviewDates from './ReviewDates.svelte';
	import UserLink from './UserLink.svelte';

	let { review, children }: { review: Review; children?: Snippet } = $props();

	const reviewer = $derived(review.user?.display_name || review.user?.username);
	const text = $derived(plainText(review.text_markdown));
</script>

<article class="review-entry">
	<div class="score">
		<span class="term">Score</span>
		{formatNumber(review.score)}
		<span class="meter" style:--score="{review.score}%" aria-hidden="true"></span>
	</div>
	<div class="about">
		<div class="top">
			<div class="byline">
				{#if review.user}<span class="reviewer"><UserLink user={review.user} /></span>{/if}
				<div class="dates"><ReviewDates {review} /></div>
			</div>
			{#if children}<div class="more">{@render children()}</div>{/if}
		</div>
		{#if text}
			<p class="excerpt">{text}</p>
			<a
				class="read"
				href={resolve('/reviews/[id]', { id: review.id })}
				aria-label={reviewer ? `Read review by ${reviewer}` : undefined}
			>
				Read review
			</a>
		{/if}
	</div>
</article>

<style>
	.review-entry {
		display: grid;
		grid-template-columns: var(--review-score-width) minmax(0, 1fr);
	}

	.score {
		font-size: var(--review-score-size);
		font-weight: var(--font-weight-strong);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.meter {
		display: block;
		inline-size: var(--review-meter-width);
		block-size: var(--slider-track-size);
		margin-block-start: var(--space-small);
		border-radius: var(--slider-track-size);
		background: linear-gradient(
			to right,
			var(--badge-background) var(--score),
			var(--slider-track-background) var(--score)
		);
	}

	.term {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		clip-path: inset(50%);
		overflow: hidden;
	}

	.more :global(.button) {
		margin-block: calc(-1 * var(--space-small));
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-small);
	}

	.byline {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--space-small);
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

	.excerpt {
		display: -webkit-box;
		max-inline-size: var(--reading-width);
		margin-block: var(--space-small);
		overflow: hidden;
		overflow-wrap: anywhere;
		line-height: var(--reading-line-height);
		-webkit-box-orient: vertical;
		-webkit-line-clamp: var(--review-excerpt-lines);
		line-clamp: var(--review-excerpt-lines);
	}

	.read {
		font-size: var(--font-size-small);
	}

	.more:empty {
		display: none;
	}
</style>
