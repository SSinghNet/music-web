<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminRecordLabelLink from '#lib/components/admin/AdminRecordLabelLink.svelte';
	import {
		FilteredReleases,
		LinkList,
		RecordLabelHeader,
		recordLabelLinks
	} from '#lib/components/catalog/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Breadcrumbs, Section, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const links = $derived(recordLabelLinks(data.label.value?.details?.links ?? []));
</script>

<Loaded resource={data.label} title="Label">
	{#snippet children(label)}
		<Breadcrumbs trail={[{ name: 'Labels', href: resolve('/labels') }, { name: label.name }]} />
		<Stack as="article">
			<RecordLabelHeader {label}><AdminRecordLabelLink labelId={label.id} /></RecordLabelHeader>
			{#if links.length > 0}
				<Section title="Links">
					{#key label.id}<LinkList {links} most={8} />{/key}
				</Section>
			{/if}
			<FilteredReleases choices={data.choices} pager={data.releases} />
		</Stack>
	{/snippet}
</Loaded>
