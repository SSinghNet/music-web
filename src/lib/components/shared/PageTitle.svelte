<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Heading } from '#lib/components/ui/index.ts';

	let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<Heading level={1}>
	{#if children}{@render children()}{:else}{title}{/if}
</Heading>
