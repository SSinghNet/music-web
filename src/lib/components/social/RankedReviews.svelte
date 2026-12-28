<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ReviewSummary } from '#lib/components/library/index.ts';
	import { Collection, Heading } from '#lib/components/ui/index.ts';

	let { title, reviews }: { title: string; reviews: Review[] } = $props();
</script>

{#if reviews.length > 0}
	<section>
		<Heading level={3}>{title}</Heading>
		<Collection items={reviews} key={(review) => review.id} label={title}>
			{#snippet item(review)}
				{#if review.release}
					<ReleaseCard release={review.release} average={false}>
						<ReviewSummary {review} />
					</ReleaseCard>
				{/if}
			{/snippet}
		</Collection>
	</section>
{/if}
