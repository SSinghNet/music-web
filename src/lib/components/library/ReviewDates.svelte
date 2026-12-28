<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { formatLocalDay } from '#lib/format.ts';

	let { review }: { review: Review } = $props();

	const edited = $derived(review.updated_at !== review.created_at);
</script>

<div>
	{formatLocalDay(review.created_at)}{#if edited}, edited {formatLocalDay(review.updated_at)}{/if}
</div>
