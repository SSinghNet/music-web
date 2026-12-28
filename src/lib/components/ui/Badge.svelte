<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		children: Snippet;
	};

	let { children }: Props = $props();
</script>

<span class="badge">{@render children()}</span>

<style>
	.badge {
		display: inline-block;
		justify-self: start;
		padding: 0.125em 0.5em;
		background: var(--badge-background);
		color: var(--badge-text);
		font-weight: var(--font-weight-strong);
		border: var(--border-width) var(--border-style) var(--color-border);
		border-radius: var(--card-radius);
	}
</style>
