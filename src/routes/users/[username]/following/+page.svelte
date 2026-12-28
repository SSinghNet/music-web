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
			<Heading level={2}>Following</Heading>
			{#key `${profile.id} ${profile.following_count}`}
				<UserFollows userId={profile.id} direction="following" />
			{/key}
		</section>
	{/snippet}
</Loaded>
