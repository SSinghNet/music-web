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
		justify-self: start;
		border: var(--border-width) var(--border-style) var(--color-border);
		border-radius: var(--radius);
	}
</style>
