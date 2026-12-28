<script lang="ts">
	import { FilteredReleases } from '#lib/components/catalog/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.tag} title="Tag">
	{#snippet children(tag)}
		<FilteredReleases choices={data.choices} pager={data.releases}>
			{#snippet heading()}<PageTitle title={tag.name} />{/snippet}
		</FilteredReleases>
	{/snippet}
</Loaded>
