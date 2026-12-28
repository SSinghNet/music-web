<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		level: 1 | 2 | 3 | 4;
		children: Snippet;
	};

	let { level, children }: Props = $props();
</script>

<svelte:element this={`h${level}`} class={['heading', `level-${level}`]}>
	{@render children()}
</svelte:element>

<style>
	.heading {
		margin-block: 0 var(--space-medium);
		font-family: var(--font-family-heading);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		line-height: 1.15;
		overflow-wrap: anywhere;
	}

	.level-1 {
		font-size: var(--page-title-size);
	}

	.level-2 {
		font-size: var(--section-title-size);
	}
</style>
