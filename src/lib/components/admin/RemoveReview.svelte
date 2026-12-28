<script lang="ts">
	import { deleteUserReview } from '#lib/api/admin.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { session } from '#lib/state/session.svelte.ts';

	type Props = { reviewId: string; onremoved: () => unknown };

	let { reviewId, onremoved }: Props = $props();

	async function remove() {
		await deleteUserReview(reviewId);
		await onremoved();
	}
</script>

{#if session.admin}
	<ActionButton action={remove} question="Remove this review? This cannot be undone.">
		Remove review
	</ActionButton>
{/if}
