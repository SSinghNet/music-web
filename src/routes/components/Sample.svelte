<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { Heading, Stack } from '#lib/components/ui/index.ts';
	import { addToContents, entryId } from './contents.ts';

	type Props = { folder: string; name: string; partsOnly?: string; children?: Snippet };

	let { folder, name, partsOnly, children }: Props = $props();

	const add = addToContents();

	onMount(() => add({ folder, name }));
</script>

<section data-parts-only={partsOnly ? '' : undefined}>
	<Stack>
		<div id={entryId({ folder, name })}><Heading level={3}>{name}</Heading></div>
		{#if partsOnly}<p>{partsOnly}</p>{/if}
		{@render children?.()}
	</Stack>
</section>
