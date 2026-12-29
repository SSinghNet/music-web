<script lang="ts">
	import { ExternalLink } from '#lib/components/ui/index.ts';
</script>

<footer class="site-footer">
	<div class="inner">
		<p class="name">SSingh.Net</p>
		<p>
			Release data, genres and ratings from <ExternalLink href="https://musicbrainz.org">
				MusicBrainz
			</ExternalLink>. Genres and ratings are licensed under
			<ExternalLink href="https://creativecommons.org/licenses/by-nc-sa/3.0/">
				CC BY-NC-SA 3.0
			</ExternalLink>.
		</p>
	</div>
</footer>

<style>
	.site-footer {
		border-block-start: var(--site-border);
		color: var(--color-text-muted);
		font-size: var(--site-footer-font-size);
	}

	.inner {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-small) var(--space-large);
		box-sizing: border-box;
		max-inline-size: var(--content-max-width);
		margin-inline: auto;
		padding: var(--site-footer-padding) var(--site-gutter);
	}

	p {
		margin: 0;
	}

	.name {
		font-weight: var(--font-weight-strong);
		white-space: nowrap;
	}

	.site-footer :global(a) {
		color: inherit;
	}

	@media (hover: hover) {
		.site-footer :global(a:hover) {
			color: var(--color-text);
		}
	}
</style>
