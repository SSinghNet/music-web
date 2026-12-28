<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { Collection, Heading } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { title, reviews }: { title: string; reviews: Review[] } = $props();
</script>

{#if reviews.length > 0}
	<section>
		<Heading level={3}>{title}</Heading>
		<Collection items={reviews} key={(review) => review.id} label={title}>
			{#snippet item(review)}
				{#if review.release}
					<ReleaseCard
						release={review.release}
						{review}
						myScore={review.user && review.user.id === session.profile?.id
							? review.score
							: undefined}
					/>
				{/if}
			{/snippet}
		</Collection>
	</section>
{/if}
