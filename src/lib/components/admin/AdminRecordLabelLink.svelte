<script lang="ts">
	import Pencil from '@lucide/svelte/icons/pencil';
	import { resolve } from '$app/paths';
	import { IconButton } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { labelId }: { labelId: string } = $props();
</script>

{#if session.admin}
	<IconButton
		icon={Pencil}
		label="Edit this label"
		kind="quiet"
		href={resolve('/admin/labels/[id]', { id: labelId })}
	/>
{/if}
