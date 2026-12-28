<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import ReviewDates from './ReviewDates.svelte';
	import ReviewText from './ReviewText.svelte';
	import UserLink from './UserLink.svelte';

	let { review }: { review: Review } = $props();
</script>

<Stack as="article">
	<div>
		{#if review.user}<div><UserLink user={review.user} /></div>{/if}
		<div>Score: {review.score}</div>
		<ReviewDates {review} />
	</div>
	<ReviewText markdown={review.text_markdown} />
</Stack>
