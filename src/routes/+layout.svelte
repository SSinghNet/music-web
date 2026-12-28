<script lang="ts">
	import '#lib/theme/base.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { Button, Cluster, ExternalLink, Stack, TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let query = $derived(
		page.url.pathname === resolve('/search') ? (page.url.searchParams.get('q') ?? '') : ''
	);

	void session.start();

	const sections = [
		{ href: resolve('/new-music'), name: 'New music' },
		{ href: resolve('/releases'), name: 'Releases' },
		{ href: resolve('/artists'), name: 'Artists' },
		{ href: resolve('/tags'), name: 'Tags' }
	];

	const personal = $derived(
		session.profile
			? [
					{
						href: resolve('/users/[username]', { username: session.profile.username }),
						name: session.profile.display_name
					},
					{ href: resolve('/listened'), name: 'Listened' },
					{ href: resolve('/spotify'), name: 'Spotify' },
					{ href: resolve('/settings'), name: 'Settings' },
					...(session.admin ? [{ href: resolve('/admin'), name: 'Admin' }] : [])
				]
			: [{ href: resolve('/sign-in'), name: 'Sign in' }]
	);
</script>

<svelte:window onstorage={session.followOtherTabs} />

<Stack>
	<header>
		<Cluster>
			<nav aria-label="Main">
				<Cluster>
					{#each sections as { href, name } (href)}
						<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{name}</a>
					{/each}
				</Cluster>
			</nav>
			<nav aria-label="Account">
				<Cluster>
					{#if !session.starting}
						{#each personal as { href, name } (href)}
							<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{name}</a>
						{/each}
					{/if}
					{#if session.profile}
						<ActionButton action={session.signOut}>Sign out</ActionButton>
					{/if}
				</Cluster>
			</nav>
			<form role="search" action={resolve('/search')}>
				<Cluster>
					<TextField
						label="Search"
						name="q"
						type="search"
						maxlength={200}
						required
						bind:value={query}
					/>
					<Button type="submit">Search</Button>
				</Cluster>
			</form>
		</Cluster>
	</header>
	<main>{@render children()}</main>
	<footer>
		<p>
			Release data, genres and ratings from <ExternalLink href="https://musicbrainz.org">
				MusicBrainz
			</ExternalLink>. Genres and ratings are licensed under
			<ExternalLink href="https://creativecommons.org/licenses/by-nc-sa/3.0/">
				CC BY-NC-SA 3.0
			</ExternalLink>.
		</p>
	</footer>
</Stack>
