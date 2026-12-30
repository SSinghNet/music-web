<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { AdminOnly } from '#lib/components/admin/index.ts';
	import { NavLinks, placeIn, Stack } from '#lib/components/ui/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const sections = [
		{ path: resolve('/admin'), query: '', name: 'Overview' },
		{
			path: resolve('/admin/pending'),
			query: '?status=retrying&status=escalated',
			name: 'Pending'
		},
		{ path: resolve('/admin/metadata'), query: '', name: 'MusicBrainz' },
		{ path: resolve('/admin/reviews'), query: '', name: 'Reviews' },
		{ path: resolve('/admin/tags'), query: '', name: 'Tags' },
		{ path: resolve('/admin/users'), query: '', name: 'Users' }
	];
</script>

<AdminOnly>
	<Stack>
		<NavLinks
			label="Admin"
			links={sections.map(({ path, query, name }) => ({
				href: path + query,
				name,
				current:
					path === resolve('/admin') ? page.url.pathname === path : placeIn(page.url.pathname, path)
			}))}
		/>
		{@render children()}
	</Stack>
</AdminOnly>
