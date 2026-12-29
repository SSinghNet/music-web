<script lang="ts">
	import { resolve } from '$app/paths';
	import AdminRecordLabelLink from '#lib/components/admin/AdminRecordLabelLink.svelte';
	import {
		FilteredReleases,
		LinkList,
		RecordLabelHeader,
		recordLabelLinks,
		SourcedText
	} from '#lib/components/catalog/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { BlankHeader, Breadcrumbs, Columns, Section, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const links = $derived(recordLabelLinks(data.label.value?.details?.links ?? []));
</script>

{#snippet linked(id: string)}
	<Section title="Links">
		{#key id}<LinkList {links} most={8} />{/key}
	</Section>
{/snippet}

<Loaded resource={data.label} title="Label">
	{#snippet waiting()}
		<Breadcrumbs trail={[{ name: 'Labels', href: resolve('/labels') }, { name: '' }]} />
		<BlankHeader kind="plain" />
	{/snippet}
	{#snippet children(label)}
		<Breadcrumbs trail={[{ name: 'Labels', href: resolve('/labels') }, { name: label.name }]} />
		<Stack as="article">
			<RecordLabelHeader {label}><AdminRecordLabelLink labelId={label.id} /></RecordLabelHeader>
			{#if label.details?.description?.text}
				<Columns>
					{#snippet side()}
						{#if links.length > 0}{@render linked(label.id)}{/if}
					{/snippet}
					<Section title="About"><SourcedText content={label.details.description} /></Section>
				</Columns>
			{:else if links.length > 0}
				{@render linked(label.id)}
			{/if}
			<FilteredReleases choices={data.choices} pager={data.releases} />
		</Stack>
	{/snippet}
</Loaded>
