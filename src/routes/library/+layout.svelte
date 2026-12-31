<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { NavLinks, Stack } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const sections = [
		{ href: resolve('/library/to-listen'), name: 'To listen' },
		{ href: resolve('/library/listened'), name: 'Listened' },
		{ href: resolve('/library/reviews'), name: 'Reviews' },
		{ href: resolve('/library/lists'), name: 'Lists' },
		{ href: resolve('/library/stats'), name: 'Stats' },
		{ href: resolve('/library/spotify'), name: 'Spotify' }
	];
</script>

<Stack>
	{#if session.user}
		<NavLinks
			label="Library"
			links={sections.map((section) => ({
				...section,
				current: page.url.pathname === section.href
			}))}
		/>
	{/if}
	{@render children()}
</Stack>
