<script lang="ts">
	import Cluster from './Cluster.svelte';
	import type { NavLink } from './nav.ts';

	let { label, links }: { label: string; links: NavLink[] } = $props();
</script>

<nav class="nav" aria-label={label}>
	<Cluster>
		{#each links as { href, name, current, divided } (href)}
			<a
				class={['nav-link', { divided }]}
				{href}
				aria-current={current === 'section' ? 'true' : current ? 'page' : undefined}
			>
				{name}
			</a>
		{/each}
	</Cluster>
</nav>

<style>
	.nav {
		border-block-end: var(--row-border);
	}

	.nav > :global(.cluster) {
		gap: 0 var(--nav-gap, var(--tab-gap));
	}

	.nav-link {
		border-block-end: var(--site-current-width) solid transparent;
		padding-block: var(--tab-padding) calc(var(--tab-padding) - var(--site-current-width));
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-weight: var(--button-font-weight);
		text-decoration: none;
		white-space: nowrap;
	}

	.divided {
		position: relative;
		margin-inline-start: var(--nav-gap, var(--tab-gap));
	}

	.divided::before {
		position: absolute;
		inset-block: var(--tab-padding) calc(var(--tab-padding) - var(--site-current-width));
		inset-inline-start: calc(-1 * var(--nav-gap, var(--tab-gap)));
		border-inline-start: var(--site-border);
		content: '';
		pointer-events: none;
	}

	.nav-link:any-link {
		color: var(--color-text-muted);
	}

	.nav-link[aria-current] {
		color: var(--color-text);
	}

	@media (hover: hover) {
		.nav-link:any-link:hover {
			color: var(--color-text);
		}
	}

	.nav-link:focus-visible {
		outline-color: var(--color-text);
		outline-offset: -2px;
	}

	.nav-link[aria-current] {
		border-color: var(--site-current-color);
	}
</style>
