<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		term: string;
		children: Snippet;
	};

	let { term, children }: Props = $props();
</script>

<dt>{term}</dt>
<dd>{@render children()}</dd>

<style>
	dt {
		color: var(--color-text-muted);
	}
</style>
