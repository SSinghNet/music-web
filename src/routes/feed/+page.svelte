<script lang="ts">
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { Feed, ProfileTabs } from '#lib/components/social/index.ts';
	import { BlankItems, BlankTabs, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Feed" />
	<SignedIn>
		{#snippet waiting()}
			<Stack>
				<BlankTabs count={7} />
				<BlankItems />
			</Stack>
		{/snippet}
		{#snippet children(profile)}
			<Stack>
				<ProfileTabs {profile} />
				<Feed />
			</Stack>
		{/snippet}
	</SignedIn>
</Stack>
