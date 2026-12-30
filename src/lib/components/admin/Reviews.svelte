<script lang="ts">
	import { untrack } from 'svelte';
	import { listReviews } from '#lib/api/admin.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Section } from '#lib/components/ui/index.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import ReviewCard from './ReviewCard.svelte';

	let { query = '' }: { query?: string } = $props();

	const searched = untrack(() => query);
	const reviews = keep(
		`admin reviews ${searched}`,
		() => new Pager((page) => listReviews(searched, page))
	);
</script>

<Section title={searched ? 'Reviews found' : 'All reviews'}>
	<PagedCollection pager={reviews} label="Reviews" rows>
		{#snippet item(review)}
			<ReviewCard {review} onremoved={reviews.reload} />
		{/snippet}
		{#snippet empty()}
			<p>{searched ? `No reviews found for “${searched}”.` : 'There are no reviews yet.'}</p>
		{/snippet}
	</PagedCollection>
</Section>
