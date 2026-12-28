<script lang="ts">
	import type { Snippet } from 'svelte';
	import Heading from './Heading.svelte';

	type Props = { title: string; panel?: boolean; children: Snippet };

	let { title, panel = false, children }: Props = $props();

	const id = $props.id();
</script>

<section class="section" aria-labelledby={id}>
	<Heading level={2}><span {id}>{title}</span></Heading>
	<div class={{ panel }}>{@render children()}</div>
</section>

<style>
	.section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-small);
	}

	.section > :global(.heading) {
		margin: 0;
		font-size: var(--section-title-size);
		font-weight: var(--font-weight-strong);
	}

	.panel {
		border: var(--card-border);
		border-radius: var(--card-radius);
		padding: var(--panel-padding);
		background: var(--card-background);
	}

	.panel > :global(:first-child) {
		margin-block-start: 0;
	}

	.panel > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
