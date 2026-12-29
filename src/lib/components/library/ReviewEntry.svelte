<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { Review } from '#lib/api/library.ts';
	import { formatNumber } from '#lib/format.ts';
	import { markdown } from '#lib/state/markdown.svelte.ts';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewText from './ReviewText.svelte';
	import UserLink from './UserLink.svelte';

	type Props = { review: Review; full?: boolean; children?: Snippet };

	let { review, full = false, children }: Props = $props();

	const reviewer = $derived(review.user?.display_name || review.user?.username);
	const { code, failed } = $derived(markdown(review.text_markdown !== '' && !full));
	const text = $derived(
		code?.plainText(review.text_markdown) ?? (failed ? review.text_markdown : '')
	);
	const waiting = $derived(review.text_markdown !== '' && !code && !failed);
</script>

<article class={['review-entry', { full }]}>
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
		{#if (text || waiting) && !full}
			<p class="excerpt" aria-busy={waiting}>{text || '\u00a0'}</p>
			<a
				class="read"
				href={resolve('/reviews/[id]', { id: review.id })}
				aria-label={reviewer ? `Read review by ${reviewer}` : undefined}
			>
				Read review
			</a>
		{/if}
	</div>
	{#if full && review.text_markdown}
		<div class="text"><ReviewText markdown={review.text_markdown} /></div>
	{/if}
</article>

<style>
	.review-entry {
		display: grid;
		grid-template-columns: var(--review-score-width) minmax(0, 1fr);
	}

	.full {
		--review-score-size: var(--review-score-size-full);
		--review-score-width: var(--review-score-width-full);
		--review-meter-width: var(--review-meter-width-full);

		align-items: center;
		row-gap: var(--review-text-gap);
	}

	.full .top {
		align-items: center;
	}

	.full .byline {
		display: block;
	}

	.text {
		grid-column: 1 / -1;
		max-inline-size: var(--reading-width);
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

	@media (hover: hover) {
		.reviewer :global(a:hover) {
			text-decoration: underline;
		}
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
