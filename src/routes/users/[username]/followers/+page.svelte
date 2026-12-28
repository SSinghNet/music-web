<script lang="ts">
	import { Loaded } from '#lib/components/shared/index.ts';
	import { UserFollows } from '#lib/components/social/index.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section>
			<Heading level={2}>Followers</Heading>
			{#key `${profile.id} ${profile.follower_count}`}
				<UserFollows userId={profile.id} direction="followers" />
			{/key}
		</section>
	{/snippet}
</Loaded>
