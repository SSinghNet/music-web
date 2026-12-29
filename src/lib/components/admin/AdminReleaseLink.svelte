<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { resolve } from '$app/paths';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { releaseId }: { releaseId: string } = $props();
</script>

{#if session.admin}
	<IconButton
		icon={Pencil}
		label="Edit this release"
		text="Edit"
		kind="quiet"
		href={resolve('/admin/releases/[id]', { id: releaseId })}
	/>
{/if}
