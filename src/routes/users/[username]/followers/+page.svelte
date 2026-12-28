<script lang="ts">
	import { Loaded } from '#lib/components/shared/index.ts';
	import { UserFollows } from '#lib/components/social/index.ts';
	import { Section } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<Section title="Followers">
			{#key `${profile.id} ${profile.follower_count}`}
				<UserFollows userId={profile.id} direction="followers" />
			{/key}
		</Section>
	{/snippet}
</Loaded>
