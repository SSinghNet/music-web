<script lang="ts">
	import { Loaded } from '#lib/components/shared/index.ts';
	import { UserStatistics } from '#lib/components/social/index.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section>
			<Heading level={2}>{data.year ? `Year in review: ${data.year}` : 'Statistics'}</Heading>
			{#key `${profile.id} ${data.year}`}
				<UserStatistics userId={profile.id} username={profile.username} year={data.year} />
			{/key}
		</section>
	{/snippet}
</Loaded>
