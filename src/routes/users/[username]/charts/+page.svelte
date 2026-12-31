<script lang="ts">
	import { Charts, userCharts } from '#lib/components/library/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section aria-label="Charts">
			{#key profile.id}<Charts source={userCharts(profile.id)} choices={data.choices} />{/key}
		</section>
	{/snippet}
</Loaded>
