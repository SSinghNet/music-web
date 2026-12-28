<script lang="ts">
	import { ReleaseCard, ReleaseFilterForm } from '#lib/components/catalog/index.ts';
	import { Loaded, PagedCollection, PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.tag} title="Tag">
	{#snippet children(tag)}
		<Stack>
			<PageTitle title={tag.name} />
			<ReleaseFilterForm choices={data.choices} />
			<PagedCollection pager={data.releases} label="Releases">
				{#snippet item(release)}<ReleaseCard {release} />{/snippet}
			</PagedCollection>
		</Stack>
	{/snippet}
</Loaded>
