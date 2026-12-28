<script lang="ts">
	import { startLink } from '#lib/api/spotify.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';

	async function link() {
		window.location.assign(await startLink());
	}
</script>

<div><ActionButton action={link}>Link Spotify</ActionButton></div>
