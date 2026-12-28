<script lang="ts">
	import type { Link } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';
	import { siteName } from './site-name.ts';

	let { links }: { links: Link[] } = $props();
</script>

<ul class="links" role="list">
	{#each links as link, index (index)}
		<li><ExternalLink href={link.url}>{siteName(link)}</ExternalLink></li>
	{/each}
</ul>

<style>
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-small);
		margin: 0;
		padding: 0;
		font-size: var(--font-size-small);
		list-style: none;
	}

	li :global(a) {
		display: block;
		border: var(--button-border);
		border-radius: var(--card-radius);
		padding: var(--link-padding);
		background: var(--card-background);
		color: var(--color-text);
		text-decoration: none;
		transition: background-color var(--card-transition);
	}

	li :global(a:hover) {
		background: var(--button-hover-background);
	}
</style>
