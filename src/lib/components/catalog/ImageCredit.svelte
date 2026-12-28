<script lang="ts">
	import type { ImageCredit } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { credit }: { credit: ImageCredit } = $props();
</script>

<p>
	Photo: <ExternalLink href={credit.source_url}>{credit.author || 'Unknown author'}</ExternalLink>
	<ExternalLink href={credit.license_url}>{credit.license}</ExternalLink>
</p>
