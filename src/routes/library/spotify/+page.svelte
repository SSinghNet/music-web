<script lang="ts">
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { SpotifyAccount } from '#lib/components/spotify/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Spotify" />
	<SignedIn>
		{#snippet children()}<div class="account"><SpotifyAccount /></div>{/snippet}
	</SignedIn>
</Stack>

<style>
	.account {
		max-inline-size: var(--review-page-width);
	}
</style>
