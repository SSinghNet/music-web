<script lang="ts">
	import type { ImageCredit } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { credit }: { credit: ImageCredit } = $props();
</script>

<p class="image-credit">
	Photo: <ExternalLink href={credit.source_url}>{credit.author || 'Unknown author'}</ExternalLink>,
	<ExternalLink href={credit.license_url}>{credit.license}</ExternalLink>
</p>

<style>
	.image-credit {
		margin: 0;
		color: var(--card-text-muted);
		font-size: var(--image-credit-font-size);
		overflow-wrap: anywhere;
	}

	.image-credit :global(a) {
		color: inherit;
		text-decoration: underline;
	}
</style>
