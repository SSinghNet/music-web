<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '#lib/components/ui/index.ts';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<form class="filters" aria-label={label}>
	{@render children()}
	<Button type="submit">Apply</Button>
</form>

<style>
	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--filter-gap);
	}
</style>
