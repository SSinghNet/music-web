<script lang="ts">
	import { Listened } from '#lib/components/library/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { BlankItems, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Listened" />
	<SignedIn>
		{#snippet waiting()}<BlankItems />{/snippet}
		{#snippet children()}<Listened />{/snippet}
	</SignedIn>
</Stack>
