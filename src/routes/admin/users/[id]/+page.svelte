<script lang="ts">
	import { UserEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Edit user')}</title>
</svelte:head>

{#key params.id}<UserEditor id={params.id} />{/key}
