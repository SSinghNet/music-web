<script lang="ts">
	import { ReleaseEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Edit release')}</title>
</svelte:head>

{#key params.id}<ReleaseEditor id={params.id} />{/key}
