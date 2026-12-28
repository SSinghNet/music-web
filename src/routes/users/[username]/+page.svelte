<script lang="ts">
	import { UserReviews } from '#lib/components/library/index.ts';
	import { Loaded } from '#lib/components/shared/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.profile}>
	{#snippet children(profile)}
		<section aria-label="Reviews">
			{#key profile.id}<UserReviews userId={profile.id} />{/key}
		</section>
	{/snippet}
</Loaded>
