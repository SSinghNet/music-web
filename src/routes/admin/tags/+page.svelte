<script lang="ts">
	import { TagList } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Stack, TextField } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="Edit tags" />
	<form aria-label="Find tags">
		<Cluster>
			<TextField label="Find tags" name="q" type="search" maxlength={200} bind:value={query} />
			<Button type="submit">Find</Button>
		</Cluster>
	</form>
	{#key data.query}<TagList query={data.query} />{/key}
</Stack>
