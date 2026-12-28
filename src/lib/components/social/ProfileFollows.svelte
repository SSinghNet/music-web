<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Profile } from '#lib/api/library.ts';
	import { NavLinks, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import FollowButton from './FollowButton.svelte';

	let { profile, onchange }: { profile: Profile; onchange: () => Promise<unknown> } = $props();

	const me = $derived(session.profile?.id);
	const links = $derived([
		{
			href: resolve('/users/[username]/followers', { username: profile.username }),
			name: `${formatNumber(profile.follower_count)} ${profile.follower_count === 1 ? 'follower' : 'followers'}`
		},
		{
			href: resolve('/users/[username]/following', { username: profile.username }),
			name: `${formatNumber(profile.following_count)} following`
		}
	]);
</script>

<Stack>
	{#if me && me !== profile.id}
		{#key `${me} ${profile.id}`}<FollowButton userId={profile.id} {onchange} />{/key}
	{/if}
	<NavLinks
		label="Follows"
		links={links.map((link) => ({ ...link, current: page.url.pathname === link.href }))}
	/>
</Stack>
