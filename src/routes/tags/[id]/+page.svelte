<script lang="ts">
	import { resolve } from '$app/paths';
	import { FilteredReleases } from '#lib/components/catalog/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Breadcrumbs } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.tag} title="Tag">
	{#snippet children(tag)}
		<Breadcrumbs trail={[{ name: 'Tags', href: resolve('/tags') }, { name: tag.name }]} />
		<FilteredReleases choices={data.choices} pager={data.releases}>
			{#snippet heading()}<PageTitle title={tag.name} />{/snippet}
		</FilteredReleases>
	{/snippet}
</Loaded>
