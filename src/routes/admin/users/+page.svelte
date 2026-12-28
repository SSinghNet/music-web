<script lang="ts">
	import { Users } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Stack, TextField } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="Users" />
	<form aria-label="Find users">
		<Cluster>
			<TextField label="Find users" name="q" type="search" maxlength={200} bind:value={query} />
			<Button type="submit">Find</Button>
		</Cluster>
	</form>
	{#key data.query}<Users query={data.query} />{/key}
</Stack>
