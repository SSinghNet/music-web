<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import BlankText from './BlankText.svelte';
	import type { Breadcrumb } from './breadcrumb.ts';

	let { trail }: { trail: Breadcrumb[] } = $props();
</script>

<nav class="breadcrumbs" aria-label="Breadcrumb">
	<ol>
		{#each trail as { name, href }, index (index)}
			<li>
				{#if index > 0}<ChevronRight size="1em" aria-hidden="true" />{/if}
				{#if href}
					<a {href}>{name}</a>
				{:else}
					<span class="here" aria-current="page">
						{#if name}{name}{:else}<BlankText />{/if}
					</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	.breadcrumbs {
		margin-block: var(--breadcrumb-margin) calc(var(--space-small) + var(--breadcrumb-margin));
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	ol {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex: none;
		align-items: center;
		max-inline-size: var(--breadcrumb-max-width);
	}

	li:last-child {
		flex: 0 1 auto;
		min-inline-size: 0;
		max-inline-size: none;
	}

	li :global(svg) {
		flex: none;
		margin-inline: var(--breadcrumb-gap);
	}

	a,
	.here {
		overflow: hidden;
		padding-block: var(--breadcrumb-padding);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.breadcrumbs a {
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		.breadcrumbs a:hover {
			color: var(--color-text);
			text-decoration: underline;
		}
	}

	a:focus-visible {
		outline-color: var(--color-text);
		outline-offset: -2px;
	}

	.here {
		color: var(--color-text);
	}
</style>
