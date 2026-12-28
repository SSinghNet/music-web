<script lang="ts">
	import type { SpotifyName } from '#lib/api/spotify.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { names }: { names: SpotifyName[] } = $props();
</script>

{#each names as { name, url }, index (index)}
	{index > 0 ? ', ' : ''}<ExternalLink href={url}>{name}</ExternalLink>
{/each}
