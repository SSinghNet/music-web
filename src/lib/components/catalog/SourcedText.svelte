<script lang="ts">
	import type { SourcedText } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';

	let { content }: { content: SourcedText } = $props();

	const paragraphs = $derived(content.text.split(/\n+/).filter((part) => part.trim() !== ''));
</script>

{#each paragraphs as paragraph, index (index)}<p>{paragraph}</p>{/each}
<p>
	{#if content.source_url}<ExternalLink href={content.source_url}>Source</ExternalLink>{/if}
	{content.license}
</p>
