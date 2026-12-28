<script lang="ts">
	import { UserCharts } from '#lib/components/library/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import { Heading } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section>
			<Heading level={2}>Charts</Heading>
			{#key profile.id}<UserCharts userId={profile.id} choices={data.choices} />{/key}
		</section>
	{/snippet}
</Loaded>
