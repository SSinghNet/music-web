<script lang="ts">
	import { Waiting } from '#lib/components/ui/index.ts';
	import { markdown as load } from '#lib/state/markdown.svelte.ts';
	import PlainText from './PlainText.svelte';

	let { markdown }: { markdown: string } = $props();

	const { code, failed } = $derived(load(markdown !== ''));
	const html = $derived(code?.safeHtml(markdown) ?? '');
	const longWord = $derived(code?.hasLongWord(html));
</script>

{#if !markdown}{:else if code}
	<div class={['review-text', { 'long-word': longWord }]}>{@html html}</div>
{:else if failed}
	<div class="review-text"><PlainText text={markdown} /></div>
{:else}
	<Waiting />
{/if}

<style>
	.review-text {
		line-height: var(--reading-line-height-full);
		overflow-wrap: anywhere;
	}

	.long-word {
		font-kerning: none;
	}

	.review-text :global(:is(p, ul, ol, blockquote, pre)) {
		margin-block: 0 var(--review-paragraph-gap);
	}

	.review-text :global(:last-child) {
		margin-block-end: 0;
	}

	.review-text :global(:is(ul, ol)) {
		padding-inline-start: 1.5em;
	}

	.review-text :global(li + li),
	.review-text :global(li > :is(ul, ol)) {
		margin-block-start: calc(var(--space-small) / 2);
	}

	.review-text :global(li::marker) {
		color: var(--color-text-muted);
	}

	.review-text :global(blockquote) {
		margin-inline: 0;
		border-inline-start: var(--quote-border);
		padding-inline-start: var(--space-medium);
		color: var(--color-text-muted);
	}

	.review-text :global(code) {
		border-radius: var(--option-radius);
		padding: 0.1em 0.3em;
		background: var(--code-background);
		font-size: 0.9em;
	}

	.review-text :global(pre) {
		border-radius: var(--card-radius);
		padding: var(--card-padding);
		background: var(--code-background);
		white-space: pre-wrap;
	}

	.review-text :global(pre code) {
		padding: 0;
		background: none;
	}

	.review-text :global(hr) {
		margin-block: var(--review-text-gap);
		border: 0;
		border-block-start: var(--row-border);
	}
</style>
