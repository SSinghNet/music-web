<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { PlainText } from '#lib/components/library/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { ProfileFollows } from '#lib/components/social/index.ts';
	import { Avatar, NavLinks, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import type { LayoutProps } from './$types';

	let { data, params, children: content }: LayoutProps = $props();

	const sections = $derived([
		{
			href: resolve('/users/[username]', params),
			name: `Reviews (${formatNumber(data.profile.value?.review_count ?? 0)})`
		},
		{
			href: resolve('/users/[username]/lists', params),
			name: `Lists (${formatNumber(data.profile.value?.list_count ?? 0)})`
		},
		{ href: resolve('/users/[username]/charts', params), name: 'Charts' },
		{ href: resolve('/users/[username]/statistics', params), name: 'Statistics' }
	]);
</script>

<Loaded resource={data.profile} title="Profile">
	{#snippet children(profile)}
		{const name = $derived(profile.display_name || profile.username)}
		<Stack>
			<PageTitle title={name} />
			<Avatar src={profile.picture_url} alt="Picture of {name}" {name} />
			{#if profile.bio}<PlainText text={profile.bio} />{/if}
			<ProfileFollows {profile} onchange={data.profile.load} />
			<NavLinks
				label="Profile"
				links={sections.map((section) => ({
					...section,
					current: page.url.pathname === section.href
				}))}
			/>
			{@render content()}
		</Stack>
	{/snippet}
</Loaded>
