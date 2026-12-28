<script lang="ts">
	import type { Snippet } from 'svelte';
	import Heading from './Heading.svelte';

	type Props = {
		title: string;
		panel?: boolean;
		aside?: Snippet;
		element?: HTMLElement;
		children: Snippet;
	};

	let { title, panel = false, aside, element = $bindable(), children }: Props = $props();

	const id = $props.id();
</script>

<section class={['section', { panel }]} aria-labelledby={id} bind:this={element} tabindex="-1">
	<div class="top">
		<Heading level={2}><span {id}>{title}</span></Heading>
		{@render aside?.()}
	</div>
	<div class="content">{@render children()}</div>
</section>

<style>
	.section {
		--color-link: var(--color-text);
		--color-link-visited: var(--color-text);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-medium);
	}

	.section :global(:focus-visible) {
		outline-color: var(--color-text);
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.top > :global(.button) {
		margin-block: calc(-1 * var(--space-small));
	}

	.top > :global(.heading) {
		margin: 0;
		font-size: var(--section-title-size);
		font-weight: var(--font-weight-strong);
		line-height: 1.15;
	}

	.section:not(.panel) > .top {
		border-block-end: var(--row-border);
		padding-block-end: var(--space-small);
	}

	.panel {
		border: var(--card-border);
		border-radius: var(--card-radius);
		padding: var(--panel-padding);
		background: var(--card-background);
	}

	.content :global(h3) {
		margin-block: var(--space-small);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
	}

	.content > :global(:first-child) {
		margin-block-start: 0;
	}

	.content > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
