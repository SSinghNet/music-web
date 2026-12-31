<script lang="ts">
	import { RecentReviews } from '#lib/components/library/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Reviews" />
	<RecentReviews pager={data.reviews} />
</Stack>
