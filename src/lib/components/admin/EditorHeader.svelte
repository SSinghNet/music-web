<script lang="ts">
	import type { Snippet } from 'svelte';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Breadcrumbs, type Breadcrumb } from '#lib/components/ui/index.ts';

	type Props = {
		kind: string;
		title: string;
		note?: string;
		parents: Breadcrumb[];
		image?: Snippet;
		actions?: Snippet;
		children?: Snippet;
	};

	let { kind, title, note, parents, image, actions, children }: Props = $props();
</script>

<div>
	<Breadcrumbs trail={[...parents, { name: title }]} />
	<header class="editor-header">
		{#if image}<div class="image">{@render image()}</div>{/if}
		<div class="about">
			<div class="muted">{kind}</div>
			<PageTitle title="{kind}: {title}">{title}</PageTitle>
			{#if note}<div>{note}</div>{/if}
			{#if children}<div class="facts">{@render children()}</div>{/if}
		</div>
		{#if actions}<div class="actions">{@render actions()}</div>{/if}
	</header>
</div>

<style>
	.editor-header {
		--color-link: var(--color-text);
		--color-link-visited: var(--color-text);

		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-medium);
	}

	.image {
		--avatar-size: 100%;

		flex: none;
		inline-size: var(--admin-image-size);
		border-radius: var(--card-radius);
		overflow: hidden;
	}

	.about {
		flex: 1 1 var(--admin-field-width);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.about :global(h1) {
		margin: 0;
		font-size: var(--review-title-size);
		line-height: 1.15;
	}

	.muted,
	.facts {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--space-small) / 2) var(--space-medium);
		padding-block-start: var(--space-small);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-small);
	}
</style>
