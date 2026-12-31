<script lang="ts">
	import { UserLists } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { BlankItems, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Your lists" />
	<SignedIn>
		{#snippet waiting()}<BlankItems count={4} />{/snippet}
		{#snippet children(profile)}<UserLists userId={profile.id} />{/snippet}
	</SignedIn>
</Stack>
