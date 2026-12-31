<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { resolve } from '$app/paths';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';

	let { releaseId }: { releaseId: string } = $props();
</script>

{#if adminOptions.shown}
	<IconButton
		icon={Pencil}
		label="Edit this release"
		text="Edit"
		kind="quiet"
		href={resolve('/admin/releases/[id]', { id: releaseId })}
	/>
{/if}
