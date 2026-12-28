<script lang="ts">
	import type { Link } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { links }: { links: Link[] } = $props();

	function site(url: string): string {
		return URL.parse(url)?.hostname.replace(/^www\./, '') ?? url;
	}
</script>

<ul>
	{#each links as link, index (index)}
		<li><ExternalLink href={link.url}>{site(link.url)}</ExternalLink> ({link.type})</li>
	{/each}
</ul>
