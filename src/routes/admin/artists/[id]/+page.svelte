<script lang="ts">
	import { ArtistEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Edit artist')}</title>
</svelte:head>

{#key params.id}<ArtistEditor id={params.id} />{/key}
