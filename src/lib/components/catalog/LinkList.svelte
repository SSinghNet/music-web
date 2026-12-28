<script lang="ts">
	import type { Link } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { links }: { links: Link[] } = $props();

	function site(url: string): string {
		return URL.parse(url)?.hostname.replace(/^www\./, '') ?? url;
	}
</script>

<ul class="links">
	{#each links as link, index (index)}
		<li>
			<ExternalLink href={link.url}>{site(link.url)}</ExternalLink>
			<span class="type">{link.type}</span>
		</li>
	{/each}
</ul>

<style>
	.links {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(var(--link-min-width), 100%), 1fr));
		gap: var(--space-small) var(--space-medium);
		margin: 0;
		padding: 0;
		font-size: var(--font-size-small);
		list-style: none;
	}

	.type {
		display: block;
		color: var(--color-text-muted);
	}
</style>
