<script lang="ts">
	import { ArtistEditor } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Edit artist" />
	{#key params.id}<ArtistEditor id={params.id} />{/key}
</Stack>
