<script lang="ts">
	import '#lib/theme/base.css';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AccountMenu from '#lib/components/account/AccountMenu.svelte';
	import {
		Button,
		Cluster,
		ExternalLink,
		NavLinks,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import { expectReturn } from '#lib/state/kept.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let query = $derived(
		page.url.pathname === resolve('/search') ? (page.url.searchParams.get('q') ?? '') : ''
	);

	void session.start();

	beforeNavigate(({ type }) => expectReturn(type === 'popstate'));
	afterNavigate(() => expectReturn(false));

	const at = (href: string) => page.url.pathname === href;

	const sections = [
		{ href: resolve('/new-music'), name: 'New music' },
		{ href: resolve('/releases'), name: 'Releases' },
		{ href: resolve('/artists'), name: 'Artists' },
		{ href: resolve('/tags'), name: 'Tags' }
	];
</script>

<svelte:window onstorage={session.followOtherTabs} onpageshow={session.followAfterReturn} />

<Stack>
	<header>
		<Cluster>
			<NavLinks
				label="Main"
				links={sections.map((section) => ({ ...section, current: at(section.href) }))}
			/>
			{#if session.profile}
				<AccountMenu profile={session.profile} />
			{:else if !session.starting}
				<NavLinks
					label="Account"
					links={[{ href: resolve('/sign-in'), name: 'Sign in', current: at(resolve('/sign-in')) }]}
				/>
			{/if}
			<form role="search" action={resolve('/search')}>
				<Cluster>
					<TextField
						label="Search"
						inline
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
