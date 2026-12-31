<script lang="ts">
	import { Listened } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { ProfileTabs } from '#lib/components/social/index.ts';
	import { BlankItems, BlankTabs, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Listened" />
	<SignedIn>
		{#snippet waiting()}
			<Stack>
				<BlankTabs count={6} />
				<BlankItems />
			</Stack>
		{/snippet}
		{#snippet children(profile)}
			<Stack>
				<ProfileTabs {profile} />
				<Listened />
			</Stack>
		{/snippet}
	</SignedIn>
</Stack>
