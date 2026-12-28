<script lang="ts">
	import { resolve } from '$app/paths';
	import { ReviewCard } from '#lib/components/library/index.ts';
	import { Loaded, PageTitle } from '#lib/components/shared/index.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Loaded resource={data.review} title="Review">
	{#snippet children(review)}
		<Stack>
			<PageTitle title={review.release ? `Review of ${review.release.title}` : 'Review'} />
			{#if review.release}
				<p>
					<a href={resolve('/releases/[id]', { id: review.release.id })}>{review.release.title}</a>
				</p>
			{/if}
			<ReviewCard {review} />
		</Stack>
	{/snippet}
</Loaded>
