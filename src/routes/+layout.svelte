<script lang="ts">
	import '#lib/theme/base.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button, Cluster, ExternalLink, Stack, TextField } from '#lib/components/ui/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let query = $derived(
		page.url.pathname === resolve('/search') ? (page.url.searchParams.get('q') ?? '') : ''
	);

	const sections = [
		{ href: resolve('/new-music'), name: 'New music' },
		{ href: resolve('/releases'), name: 'Releases' },
		{ href: resolve('/artists'), name: 'Artists' },
		{ href: resolve('/tags'), name: 'Tags' }
	];
</script>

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
