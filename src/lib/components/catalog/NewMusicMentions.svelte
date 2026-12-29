<script lang="ts">
	import type { NewMusicMention } from '#lib/api/catalog.ts';
	import { ExternalLink } from '#lib/components/ui/index.ts';
	import { formatDay, formatShortDay } from '#lib/format.ts';
	import { sourceColor } from './source-color.ts';

	let { mentions }: { mentions: NewMusicMention[] } = $props();
</script>

<ul class="mentions" role="list" aria-label="New music">
	{#each mentions as mention (mention.id)}
		<li style:background={sourceColor(mention.source)}>
			<ExternalLink href={mention.link}>{mention.source}</ExternalLink>
			{#if mention.special_label}<strong>{mention.special_label}</strong>{/if}
			{#if mention.publish_date}
				<time datetime={mention.publish_date} title={formatDay(mention.publish_date)}>
					{formatShortDay(mention.publish_date)}
				</time>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.mentions {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: calc(var(--space-small) / 2);
		margin: 0;
		padding: 0;
		font-size: var(--found-font-size);
		list-style: none;
	}

	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-small);
		min-inline-size: 0;
		border-radius: var(--card-radius) var(--card-radius) 0 0;
		padding: var(--mention-padding) var(--found-padding-inline);
	}

	li :global(a) {
		display: inline-block;
		padding-block: var(--mention-link-padding);
		color: var(--color-text);
		text-decoration: none;
	}

	@media (hover: hover) {
		li :global(a:hover) {
			text-decoration: underline;
		}
	}

	li :global(a:focus-visible) {
		outline-color: var(--color-text);
	}

	strong {
		border-radius: var(--card-radius);
		padding-inline: 0.5em;
		background: var(--badge-background);
		color: var(--badge-text);
		font-weight: var(--font-weight-strong);
	}

	time {
		color: var(--card-text-muted);
	}
</style>
