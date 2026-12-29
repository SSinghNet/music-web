<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { resolve } from '$app/paths';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { artistId }: { artistId: string } = $props();
</script>

{#if session.admin}
	<IconButton
		icon={Pencil}
		label="Edit this artist"
		text="Edit"
		kind="quiet"
		href={resolve('/admin/artists/[id]', { id: artistId })}
	/>
{/if}
