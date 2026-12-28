<script lang="ts">
	import type { Snippet } from 'svelte';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div role="group" aria-label={label}>
	<div><small>{label}</small></div>
	{@render children()}
</div>
