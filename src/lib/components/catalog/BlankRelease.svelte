<script lang="ts">
	import { BlankText } from '#lib/components/ui/index.ts';
	import BlankTracks from './BlankTracks.svelte';
</script>

<div class="blank-release blank-group">
	<div class="cover"></div>
	<div class="names">
		<div class="title"><BlankText size="long" /></div>
		<div class="artists"><BlankText /></div>
	</div>
	<div class="facts"><BlankText size="long" /></div>
	<div class="tracks"><BlankTracks /></div>
</div>

<style>
	.blank-release {
		display: grid;
		grid-template-columns: minmax(0, 34%) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		align-items: start;
		column-gap: var(--panel-padding);
		border: var(--card-border);
		border-radius: var(--card-radius);
		background: var(--card-background);
		overflow: hidden;
	}

	.cover {
		grid-row: 1 / -1;
		aspect-ratio: 1;
		background: var(--blank-background);
	}

	.names {
		padding-block-start: var(--panel-padding);
	}

	.title {
		font-size: var(--release-title-size);
		line-height: 1.15;
	}

	.artists {
		padding-block-start: calc(var(--space-small) / 2);
		font-size: var(--release-artist-size);
	}

	.facts {
		padding-block: var(--space-medium);
	}

	.tracks {
		padding-inline-end: var(--panel-padding);
	}

	@media (max-width: 40rem) {
		.blank-release {
			grid-template-columns: var(--release-cover-size-small) minmax(0, 1fr);
			column-gap: 0;
			padding-block-end: var(--space-medium);
		}

		.cover {
			grid-row: 1;
		}

		.names {
			align-self: center;
			padding: var(--review-header-padding);
			padding-block-end: 0;
		}

		.title {
			font-size: var(--review-title-size);
		}

		.artists {
			font-size: inherit;
		}

		.facts,
		.tracks {
			grid-column: 1 / -1;
			padding-inline: var(--review-header-padding);
		}
	}
</style>
