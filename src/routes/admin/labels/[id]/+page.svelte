<script lang="ts">
	import { RecordLabelEditor } from '#lib/components/admin/index.ts';
	import { tabTitle } from '#lib/site.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<svelte:head>
	<title>{tabTitle('Edit label')}</title>
</svelte:head>

{#key params.id}<RecordLabelEditor id={params.id} />{/key}
