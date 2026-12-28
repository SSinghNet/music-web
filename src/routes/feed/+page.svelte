<script lang="ts">
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { Feed } from '#lib/components/social/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Feed" />
	<SignedIn>
		{#snippet children()}<Feed />{/snippet}
	</SignedIn>
</Stack>
