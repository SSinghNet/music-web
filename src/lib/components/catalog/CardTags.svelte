<script lang="ts">
	import TagLink from './TagLink.svelte';

	let { tags }: { tags: { id: string; name: string }[] } = $props();

	const shown = $derived(tags.slice(0, 2));
</script>

{#if tags.length > 0}
	<ul class="card-tags">
		{#each shown as tag (tag.id)}<li><TagLink {tag} /></li>{/each}
	</ul>
{/if}

<style>
	.card-tags {
		display: flex;
		gap: var(--space-small);
		margin: 0;
		padding: var(--score-strip-padding) var(--card-padding);
		color: var(--card-text-muted);
		font-size: var(--card-tags-font-size);
		list-style: none;
	}

	li {
		min-inline-size: 0;
		margin-block: calc(-1 * var(--card-tags-link-padding));
		padding-block: var(--card-tags-link-padding);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	li :global(a) {
		padding-block: var(--card-tags-link-padding);
		color: inherit;
		text-decoration: none;
	}

	@media (hover: hover) {
		li :global(a:hover) {
			text-decoration: underline;
		}
	}

	li :global(a:focus-visible) {
		outline-offset: -2px;
	}
</style>
