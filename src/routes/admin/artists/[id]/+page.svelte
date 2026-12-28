<script lang="ts">
	import { ArtistEditor } from '#lib/components/admin/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>Edit artist</title>
</svelte:head>

{#key params.id}<ArtistEditor id={params.id} />{/key}
