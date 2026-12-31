<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { resolve } from '$app/paths';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';

	let { artistId }: { artistId: string } = $props();
</script>

{#if adminOptions.shown}
	<IconButton
		icon={Pencil}
		label="Edit this artist"
		text="Edit"
		kind="quiet"
		href={resolve('/admin/artists/[id]', { id: artistId })}
	/>
{/if}
