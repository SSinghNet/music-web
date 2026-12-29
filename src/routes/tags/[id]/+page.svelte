<script lang="ts">
	import { resolve } from '$app/paths';
	import { FilteredReleases } from '#lib/components/catalog/index.ts';
	import { Filtered, Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import {
		BlankChoices,
		BlankHeader,
		BlankItems,
		BlankText,
		Breadcrumbs,
		Stack
	} from '#lib/components/ui/index.ts';
	import { typeOptions } from '#lib/filters.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.tag} title="Tag">
	{#snippet waiting()}
		<Breadcrumbs trail={[{ name: 'Tags', href: resolve('/tags') }, { name: '' }]} />
		<Stack>
			<BlankHeader kind="title" />
			<Filtered open={false}>
				{#snippet filters()}<BlankChoices counts={[typeOptions.length]} />{/snippet}
				<Stack><BlankText /><BlankItems /></Stack>
			</Filtered>
		</Stack>
	{/snippet}
	{#snippet children(tag)}
		<Breadcrumbs trail={[{ name: 'Tags', href: resolve('/tags') }, { name: tag.name }]} />
		<FilteredReleases choices={data.choices} pager={data.releases}>
			{#snippet heading()}<PageTitle title={tag.name} />{/snippet}
		</FilteredReleases>
	{/snippet}
</Loaded>
