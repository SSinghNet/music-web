<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		href: string;
		children: Snippet;
	};

	let { href, children }: Props = $props();

	const isWebUrl = $derived(
		URL.canParse(href) && ['http:', 'https:'].includes(new URL(href).protocol)
	);
</script>

{#if isWebUrl}
	<a {href} rel="noreferrer noopener">{@render children()}</a>
{:else}
	{@render children()}
{/if}

<style>
	a {
		justify-self: start;
	}
</style>
