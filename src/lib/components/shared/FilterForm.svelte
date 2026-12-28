<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, Cluster, Stack } from '#lib/components/ui/index.ts';

	let { label, children }: { label: string; children: Snippet } = $props();
</script>

<form aria-label={label}>
	<Stack>
		<Cluster>{@render children()}</Cluster>
		<div><Button type="submit">Apply</Button></div>
	</Stack>
</form>
