<script lang="ts">
	import { PageTitle, SignedIn, TitleBar } from '#lib/components/shared/index.ts';
	import { SpotifyAccount } from '#lib/components/spotify/index.ts';
	import { ReadingPage } from '#lib/components/ui/index.ts';
</script>

<ReadingPage>
	<TitleBar><PageTitle title="Spotify" /></TitleBar>
	<SignedIn>
		{#snippet children()}<SpotifyAccount />{/snippet}
	</SignedIn>
</ReadingPage>
