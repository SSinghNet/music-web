<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import { Collection } from '#lib/components/ui/index.ts';
	import State from './State.svelte';

	let { of, show }: { of: Record<string, T>; show: Snippet<[T]> } = $props();
</script>

<Collection items={Object.entries(of)} key={([label]) => label}>
	{#snippet item([label, value])}
		<State {label}>{@render show(value)}</State>
	{/snippet}
</Collection>
