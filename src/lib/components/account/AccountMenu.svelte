<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ActionError } from '#lib/components/shared/index.ts';
	import { Menu, MenuItem, MenuSeparator } from '#lib/components/ui/index.ts';
	import { Action } from '#lib/state/action.svelte.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';
	import { session, type Profile } from '#lib/state/session.svelte.ts';

	let { profile }: { profile: Profile } = $props();

	const signingOut = new Action(session.signOut);

	const links = $derived([
		{ href: resolve('/users/[username]', { username: profile.username }), name: 'Profile' },
		{ href: resolve('/feed'), name: 'Feed' },
		{ href: resolve('/to-listen'), name: 'To listen' },
		{ href: resolve('/listened'), name: 'Listened' },
		{ href: resolve('/spotify'), name: 'Spotify' },
		{ href: resolve('/settings'), name: 'Settings' },
		...(adminOptions.shown ? [{ href: resolve('/admin'), name: 'Admin' }] : [])
	]);
</script>

<nav class="nav" aria-label="Account">
	<Menu label={profile.display_name || profile.username}>
		{#each links as { href, name } (href)}
			<MenuItem {href} current={page.url.pathname === href}>{name}</MenuItem>
		{/each}
		<MenuSeparator />
		<MenuItem onselect={signingOut.run} disabled={signingOut.busy}>Sign out</MenuItem>
	</Menu>
	{#if signingOut.error}<ActionError error={signingOut.error} />{/if}
</nav>
