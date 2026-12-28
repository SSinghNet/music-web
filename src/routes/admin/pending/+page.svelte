<script lang="ts">
	import { PendingQueue } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Pending items" />
	{#key data.choices}<PendingQueue choices={data.choices} />{/key}
</Stack>
