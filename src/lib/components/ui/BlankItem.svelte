<script lang="ts" module>
	export type BlankKind = 'card' | 'labelled-card' | 'line' | 'review' | 'user';
</script>

<script lang="ts">
	import BlankText from './BlankText.svelte';

	let { kind = 'card' }: { kind?: BlankKind } = $props();
</script>

{#if kind === 'line'}
	<div class="line"><BlankText /><BlankText size="short" /></div>
{:else if kind === 'user'}
	<div class="user"><span class="picture"></span><BlankText /></div>
{:else if kind === 'review'}
	<div class="review">
		<div class="score"><BlankText size="short" /></div>
		<div><BlankText size="long" /><BlankText size="full" /></div>
	</div>
{:else}
	{#if kind === 'labelled-card'}<div class="label"><BlankText size="short" /></div>{/if}
	<div class="card">
		<div class="cover"></div>
		<div class="about">
			<div class="title"><BlankText /></div>
			<div class="names"><BlankText size="short" /></div>
			<div class="facts"><BlankText size="short" /></div>
		</div>
	</div>
{/if}

<style>
	.card {
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		overflow: hidden;
	}

	.cover,
	.picture {
		background: var(--blank-background);
	}

	.cover {
		aspect-ratio: 1;
	}

	.about {
		padding: var(--card-padding);
	}

	.title {
		font-size: var(--font-size-title);
		line-height: 1.25;
	}

	.names {
		padding-block-start: var(--card-names-gap);
	}

	.facts {
		padding-block-start: calc(var(--space-small) / 2);
		font-size: var(--font-size-small);
	}

	.label {
		padding-block: var(--found-padding-block);
		font-size: var(--found-font-size);
	}

	.line {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-medium);
		border-block-end: var(--row-border);
		padding-block: var(--row-link-padding);
	}

	.user {
		display: flex;
		align-items: center;
		gap: var(--card-padding);
	}

	.picture {
		flex: none;
		inline-size: var(--user-avatar-size);
		block-size: var(--user-avatar-size);
		border-radius: 50%;
	}

	.review {
		display: grid;
		grid-template-columns: var(--review-score-width) minmax(0, 1fr);
	}

	.score {
		padding-inline-end: var(--space-medium);
	}

	@media (max-width: 40rem) {
		.label {
			display: none;
		}
	}
</style>
