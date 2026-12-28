<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import UserLink from './UserLink.svelte';

	let { review, named = false }: { review: Review; named?: boolean } = $props();

	const written = $derived(review.text_markdown.trim() !== '');
</script>

<div class="review-summary">
	<span>
		{#if named && review.user}
			<UserLink user={review.user} />
			{written ? 'reviewed this' : 'scored this'}
		{:else}
			{written ? 'Has a review' : 'Score only'}
		{/if}
	</span>
	<strong><span class="score-label">Score:</span> {review.score}</strong>
	<time datetime={review.created_at}>{formatLocalDay(review.created_at)}</time>
</div>

<style>
	.review-summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 var(--space-small);
	}

	strong {
		position: relative;
		grid-row: span 2;
		align-self: center;
		border-radius: var(--card-radius);
		padding: 0.125em 0.5em;
		background: var(--badge-background);
		color: var(--badge-text);
		font-weight: var(--font-weight-strong);
	}

	time {
		grid-column: 1;
		color: var(--card-text-muted);
	}

	.score-label {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
