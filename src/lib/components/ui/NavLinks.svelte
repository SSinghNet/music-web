<script lang="ts">
	import Cluster from './Cluster.svelte';
	import type { NavLink } from './nav.ts';

	let { label, links }: { label: string; links: NavLink[] } = $props();
</script>

<nav class="nav" aria-label={label}>
	<Cluster>
		{#each links as { href, name, current } (href)}
			<a class="nav-link" {href} aria-current={current ? 'page' : undefined}>{name}</a>
		{/each}
	</Cluster>
</nav>
