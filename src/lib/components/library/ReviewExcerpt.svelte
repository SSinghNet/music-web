<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Review } from '#lib/api/library.ts';
	import { markdown } from '#lib/state/markdown.svelte.ts';

	let { review, children }: { review: Review; children?: Snippet } = $props();

	const { code, failed } = $derived(markdown(review.text_markdown !== ''));
	const start = $derived(review.text_markdown.slice(0, 5_000));
	const text = $derived((code?.plainText(start) ?? (failed ? start : '')).slice(0, 1_000));
	const waiting = $derived(review.text_markdown !== '' && !code && !failed);
</script>

{#if text || waiting}
	<p class="excerpt" aria-busy={waiting}>{text || '\u00a0'}</p>
	{@render children?.()}
{/if}

<style>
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
</style>
