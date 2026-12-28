<script lang="ts">
	import { resolve } from '$app/paths';
	import { session } from '#lib/state/session.svelte.ts';

	let { artistId }: { artistId: string } = $props();
</script>

{#if session.admin}
	<a href={resolve('/admin/artists/[id]', { id: artistId })}>Edit this artist</a>
{/if}
