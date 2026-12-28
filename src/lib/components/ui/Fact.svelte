<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		term: string;
		children: Snippet;
	};

	let { term, children }: Props = $props();
</script>

<dt class="fact-term">{term}</dt>
<dd class="fact-value">{@render children()}</dd>

<style>
	.fact-term {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		overflow-wrap: anywhere;
	}

	.fact-value {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
