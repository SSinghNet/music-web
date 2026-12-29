<script lang="ts">
	import { Loaded } from '#lib/components/shared/index.ts';
	import { ProfileHeader, ProfileTabs } from '#lib/components/social/index.ts';
	import { BlankHeader, BlankTabs, Stack } from '#lib/components/ui/index.ts';
	import type { LayoutProps } from './$types';

	let { data, children: content }: LayoutProps = $props();
</script>

<Loaded resource={data.profile} title="Profile">
	{#snippet waiting()}
		<Stack>
			<BlankHeader kind="profile" />
			<BlankTabs count={4} />
		</Stack>
	{/snippet}
	{#snippet children(profile)}
		<Stack>
			<ProfileHeader {profile} onchange={data.profile.load} />
			<ProfileTabs {profile} />
			{@render content()}
		</Stack>
	{/snippet}
</Loaded>
