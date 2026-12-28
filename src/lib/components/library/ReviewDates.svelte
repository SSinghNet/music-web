<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { formatDay } from '#lib/format.ts';

	let { review }: { review: Review } = $props();

	const edited = $derived(review.updated_at !== review.created_at);
</script>

<div>
	{formatDay(review.created_at)}{#if edited}, edited {formatDay(review.updated_at)}{/if}
</div>
