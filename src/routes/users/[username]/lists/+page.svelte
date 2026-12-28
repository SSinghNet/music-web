<script lang="ts">
	import { UserLists } from '#lib/components/library/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section>
			<Heading level={2}>Lists</Heading>
			{#key profile.id}<UserLists userId={profile.id} oncreate={data.profile.load} />{/key}
		</section>
	{/snippet}
</Loaded>
