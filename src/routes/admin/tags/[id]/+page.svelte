<script lang="ts">
	import { TagEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Edit tag')}</title>
</svelte:head>

{#key params.id}<TagEditor id={params.id} />{/key}
