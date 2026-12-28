<script lang="ts">
	import { TagEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>Edit tag</title>
</svelte:head>

{#key params.id}<TagEditor id={params.id} />{/key}
