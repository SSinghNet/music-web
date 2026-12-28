<script lang="ts">
	import { PendingEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Pending item')}</title>
</svelte:head>

{#key params.id}<PendingEditor id={params.id} />{/key}
