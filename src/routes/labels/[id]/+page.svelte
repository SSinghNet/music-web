<script lang="ts">
	import { resolve } from '$app/paths';
	import { FilteredReleases } from '#lib/components/catalog/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Breadcrumbs } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.label} title="Label">
	{#snippet children(label)}
		<Breadcrumbs trail={[{ name: 'Labels', href: resolve('/labels') }, { name: label.name }]} />
		<FilteredReleases choices={data.choices} pager={data.releases}>
			{#snippet heading()}<PageTitle title={label.name} />{/snippet}
		</FilteredReleases>
	{/snippet}
</Loaded>
