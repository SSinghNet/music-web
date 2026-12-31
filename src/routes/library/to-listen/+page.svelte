<script lang="ts">
	import { ToListen } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { BlankItems, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="To listen" />
	<SignedIn>
		{#snippet waiting()}<BlankItems />{/snippet}
		{#snippet children()}<ToListen />{/snippet}
	</SignedIn>
</Stack>
