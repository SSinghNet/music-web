<script lang="ts">
	import { getReleaseYears } from '#lib/api/catalog.ts';
	import { FilteredReleases } from '#lib/components/catalog/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const years = keep('release years', () => new Resource(getReleaseYears));
</script>

<FilteredReleases choices={data.choices} pager={data.releases} {years}>
	{#snippet heading()}<PageTitle title="Releases" />{/snippet}
</FilteredReleases>
