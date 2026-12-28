<script lang="ts">
	import type { Review } from '#lib/api/library.ts';
	import { formatLocalDay } from '#lib/format.ts';

	let { review }: { review: Review } = $props();

	const written = $derived(formatLocalDay(review.created_at));
	const edited = $derived(formatLocalDay(review.updated_at));
</script>

<div>
	{written}{#if edited !== written}, edited {edited}{/if}
</div>
