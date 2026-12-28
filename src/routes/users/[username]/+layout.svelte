<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { ProfileHeader } from '#lib/components/social/index.ts';
	import { NavLinks, Stack } from '#lib/components/ui/index.ts';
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
		<Stack>
			<ProfileHeader {profile} onchange={data.profile.load} />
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
