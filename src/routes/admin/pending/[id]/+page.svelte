<script lang="ts">
	import { PendingEditor } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Pending item" />
	{#key params.id}<PendingEditor id={params.id} />{/key}
</Stack>
