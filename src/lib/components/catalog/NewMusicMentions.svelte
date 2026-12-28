<script lang="ts">
	import type { NewMusicMention } from '#lib/api/catalog.ts';
	import { Badge, ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay } from '#lib/format.ts';
	import { sourceColor } from './source-color.ts';

	let { mentions }: { mentions: NewMusicMention[] } = $props();
</script>

<ul class="mentions" role="list">
	{#each mentions as mention (mention.id)}
		<li>
			<span class="source" style:background={sourceColor(mention.source)}>
				<ExternalLink href={mention.link}>{mention.source}</ExternalLink>
			</span>
			{#if mention.special_label}<Badge>{mention.special_label}</Badge>{/if}
			{#if mention.publish_date}
				<time datetime={mention.publish_date}>{formatDay(mention.publish_date)}</time>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.mentions {
		display: grid;
		gap: var(--space-small);
		margin: 0;
		padding: 0;
		font-size: var(--font-size-small);
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space-small) / 2) var(--space-small);
	}

	.source {
		border-radius: var(--card-radius);
		padding: var(--found-padding-block) var(--found-padding-inline);
	}

	.source :global(a) {
		color: var(--color-text);
		text-decoration: none;
	}

	.source :global(a:hover) {
		text-decoration: underline;
	}

	time {
		margin-inline-start: auto;
		color: var(--color-text-muted);
	}
</style>
