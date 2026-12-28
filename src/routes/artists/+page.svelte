<script lang="ts">
	import { ArtistCollection } from '#lib/components/catalog/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Artists" />
	<ArtistCollection pager={data.artists} />
</Stack>
