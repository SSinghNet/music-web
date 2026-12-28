<script lang="ts">
	import { TagEditor } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Edit tag" />
	{#key params.id}<TagEditor id={params.id} />{/key}
</Stack>
