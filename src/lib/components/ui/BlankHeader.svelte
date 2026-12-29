<script lang="ts">
	import BlankText from './BlankText.svelte';

	let { kind }: { kind: 'artist' | 'review' | 'list' | 'profile' | 'plain' | 'title' } = $props();
</script>

<div class={['blank-header', 'blank-group', kind]}>
	{#if kind !== 'plain' && kind !== 'title'}<div class="picture"></div>{/if}
	<div class="about">
		<div class="title"><BlankText size="long" /></div>
		{#if kind !== 'title'}<div class="facts"><BlankText /></div>{/if}
	</div>
</div>

<style>
	.blank-header {
		display: grid;
	}

	.artist,
	.review,
	.list {
		align-items: center;
		grid-template-columns: var(--picture-size) minmax(0, 1fr);
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		overflow: hidden;
	}

	.artist {
		--picture-size: var(--artist-header-picture-size);

		align-items: end;
	}

	.review {
		--picture-size: var(--review-cover-size);
	}

	.list {
		--picture-size: var(--list-cover-size);
	}

	.profile {
		--picture-size: var(--profile-avatar-size);

		align-items: center;
		grid-template-columns: var(--picture-size) minmax(0, 1fr);
		gap: var(--space-medium);
	}

	.picture {
		inline-size: var(--picture-size);
		aspect-ratio: 1;
		background: var(--blank-background);
	}

	.profile .picture {
		border-radius: 50%;
	}

	.about {
		min-inline-size: 0;
	}

	.artist .about,
	.review .about,
	.list .about {
		padding: var(--review-header-padding);
	}

	.title {
		font-size: var(--review-title-size);
		line-height: 1.15;
	}

	.artist .title,
	.profile .title {
		font-size: var(--release-title-size);
	}

	.plain .title,
	.blank-header.title .title {
		font-size: var(--page-title-size);
	}

	.blank-header.title {
		min-block-size: var(--button-size);
		align-items: center;
	}

	.facts {
		padding-block-start: calc(var(--space-small) / 2);
	}

	.profile .facts {
		font-size: var(--font-size-small);
		padding-block: calc(var(--space-small) / 2);
	}
</style>
