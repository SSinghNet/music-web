<script lang="ts">
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { BlankStatistics, UserStatistics } from '#lib/components/social/index.ts';
	import { Section, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Stack>
	<PageTitle title="Your stats" />
	<SignedIn>
		{#snippet waiting()}<Section title="Statistics"><BlankStatistics /></Section>{/snippet}
		{#snippet children(profile)}<UserStatistics userId={profile.id} year={data.year} />{/snippet}
	</SignedIn>
</Stack>
