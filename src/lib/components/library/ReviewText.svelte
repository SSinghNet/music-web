<script lang="ts">
	import { safeHtml } from '#lib/markdown.ts';

	let { markdown }: { markdown: string } = $props();
</script>

{#if markdown}<div>{@html safeHtml(markdown)}</div>{/if}
