<script lang="ts">
	import { PendingEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>Pending item</title>
</svelte:head>

{#key params.id}<PendingEditor id={params.id} />{/key}
