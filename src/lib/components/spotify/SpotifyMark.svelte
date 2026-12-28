<script lang="ts">
	import black from './logo/spotify-black.svg';
	import white from './logo/spotify-white.svg';
</script>

<picture class="spotify-mark">
	<source media="(prefers-color-scheme: dark)" srcset={white} />
	<img src={black} alt="Spotify" />
</picture>

<style>
	.spotify-mark {
		display: flex;
		padding: var(--spotify-logo-clear-space);
	}

	img {
		inline-size: var(--spotify-logo-width);
		block-size: auto;
	}
</style>
