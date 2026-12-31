<script lang="ts">
	import { UserReviews } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { BlankItems, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Your reviews" />
	<SignedIn>
		{#snippet waiting()}<BlankItems />{/snippet}
		{#snippet children(profile)}<UserReviews userId={profile.id} />{/snippet}
	</SignedIn>
</Stack>
