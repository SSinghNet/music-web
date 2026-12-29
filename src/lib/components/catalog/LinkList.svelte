<script lang="ts">
	import type { Link } from '#lib/api/catalog.ts';
	import { Button, ExternalLink } from '#lib/components/ui/index.ts';
	import { siteName } from './site-name.ts';

	let { links, most = Infinity }: { links: Link[]; most?: number } = $props();

	let open = $state(false);

	const shown = $derived(open ? links : links.slice(0, most));
</script>

<div class="link-list">
	<ul class="links" role="list">
		{#each shown as link, index (index)}
			<li><ExternalLink href={link.url}>{siteName(link)}</ExternalLink></li>
		{/each}
	</ul>
	{#if links.length > most}
		<div>
			<Button aria-expanded={open} onclick={() => (open = !open)}>
				{open ? 'Show fewer links' : `Show all ${links.length} links`}
			</Button>
		</div>
	{/if}
</div>

<style>
	.link-list {
		display: grid;
		gap: var(--space-small);
	}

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

	@media (hover: hover) {
		li :global(a:hover) {
			background: var(--button-hover-background);
		}
	}
</style>
