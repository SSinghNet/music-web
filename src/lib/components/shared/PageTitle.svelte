<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Heading } from '#lib/components/ui/index.ts';
	import { tabTitle } from '#lib/site.ts';

	let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<svelte:head>
	<title>{tabTitle(title)}</title>
</svelte:head>

<Heading level={1}>
	{#if children}{@render children()}{:else}{title}{/if}
</Heading>
