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
		color: var(--color-link);
		font-weight: var(--font-weight-strong);
	}

	time {
		grid-column: 1 / -1;
		color: var(--color-text-muted);
	}

	.score-label {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
