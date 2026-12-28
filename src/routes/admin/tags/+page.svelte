<script lang="ts">
	import { TagList } from '#lib/components/admin/index.ts';
	import { tagSortOptions } from '#lib/components/catalog/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Select, Stack, TextField } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
	let sort = $derived(data.sort);
</script>

<Stack>
	<PageTitle title="Edit tags" />
	<form aria-label="Find tags">
		<Cluster>
			<TextField label="Find tags" name="q" type="search" maxlength={200} bind:value={query} />
			<Button type="submit">Find</Button>
		</Cluster>
	</form>
	{#if !data.query}
		<form aria-label="Sort tags">
			<Cluster>
				<Select label="Sort by" name="sort" options={tagSortOptions} bind:value={sort} />
				<Button type="submit">Sort</Button>
			</Cluster>
		</form>
	{/if}
	{#key data}<TagList query={data.query} sort={data.sort} />{/key}
</Stack>
