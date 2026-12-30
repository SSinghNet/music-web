<script lang="ts">
	import { QueueFailures, queueName } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title={queueName(data.kind)} />
	{#key data.kind}<QueueFailures kind={data.kind} />{/key}
</Stack>
