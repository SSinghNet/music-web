<script lang="ts">
	import { Charts, siteCharts } from '#lib/components/library/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Charts" />
	<Charts source={siteCharts} choices={data.choices} />
</Stack>
