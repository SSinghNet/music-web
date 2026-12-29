<script lang="ts">
	import { ToListen } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { ProfileTabs } from '#lib/components/social/index.ts';
	import { BlankItems, BlankTabs, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="To listen" />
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
				<ToListen />
			</Stack>
		{/snippet}
	</SignedIn>
</Stack>
