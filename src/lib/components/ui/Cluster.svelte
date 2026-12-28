<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		children: Snippet;
		as?: string;
		class?: ClassValue;
	};

	let { children, as = 'div', class: className }: Props = $props();
</script>

<svelte:element this={as} class={['cluster', className]}>{@render children()}</svelte:element>

<style>
	.cluster {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-small);
	}

	.cluster:has(> :global(.icon-button)) {
		align-items: center;
	}

	.cluster:has(> :global(.field):not(:global(.inline))) {
		align-items: end;
	}
</style>
