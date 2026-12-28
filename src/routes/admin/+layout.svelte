<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { AdminOnly } from '#lib/components/admin/index.ts';
	import { Cluster, Stack } from '#lib/components/ui/index.ts';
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
		{ path: resolve('/admin/tags'), query: '', name: 'Tags' },
		{ path: resolve('/admin/users'), query: '', name: 'Users' }
	];
</script>

<AdminOnly>
	<Stack>
		<nav aria-label="Admin">
			<Cluster>
				{#each sections as { path, query, name } (path)}
					<a href="{path}{query}" aria-current={page.url.pathname === path ? 'page' : undefined}>
						{name}
					</a>
				{/each}
			</Cluster>
		</nav>
		{@render children()}
	</Stack>
</AdminOnly>
