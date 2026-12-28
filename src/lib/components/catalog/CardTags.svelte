<script lang="ts">
	import TagLink from './TagLink.svelte';

	let { tags }: { tags: { id: string; name: string }[] } = $props();

	const most = 3;
	const shown = $derived(tags.slice(0, most));
	const hidden = $derived(tags.slice(most));
</script>

{#if tags.length > 0}
	<ul class="card-tags">
		{#each shown as tag (tag.id)}<li><TagLink {tag} /></li>{/each}
		{#if hidden.length > 0}
			<li title={hidden.map(({ name }) => name).join(', ')}>{hidden.length} more</li>
		{/if}
	</ul>
{/if}

<style>
	.card-tags {
		display: flex;
		flex-wrap: wrap;
		margin: 0;
		padding: calc(var(--space-small) / 2) 0 0;
		color: var(--card-text-muted);
		font-size: var(--card-tags-font-size);
		list-style: none;
	}

	li:not(:last-child)::after {
		content: ',';
		margin-inline-end: 0.35em;
	}

	li :global(a) {
		color: inherit;
		text-decoration: none;
	}

	li :global(a:hover) {
		text-decoration: underline;
	}
</style>
