<script lang="ts">
	import { Loaded } from '#lib/components/shared/index.ts';
	import { UserStatistics } from '#lib/components/social/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		{#key profile.id}<UserStatistics userId={profile.id} year={data.year} />{/key}
	{/snippet}
</Loaded>
