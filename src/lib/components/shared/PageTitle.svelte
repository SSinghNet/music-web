<script lang="ts">
	import { Heading } from '#lib/components/ui/index.ts';

	let { title }: { title: string } = $props();
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<Heading level={1}>{title}</Heading>
