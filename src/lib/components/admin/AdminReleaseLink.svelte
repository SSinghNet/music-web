<script lang="ts">
	import { resolve } from '$app/paths';
	import { session } from '#lib/state/session.svelte.ts';

	let { releaseId }: { releaseId: string } = $props();
</script>

{#if session.admin}
	<a href={resolve('/admin/releases/[id]', { id: releaseId })}>Edit this release</a>
{/if}
