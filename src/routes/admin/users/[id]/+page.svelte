<script lang="ts">
	import { UserEditor } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Edit user" />
	{#key params.id}<UserEditor id={params.id} />{/key}
</Stack>
