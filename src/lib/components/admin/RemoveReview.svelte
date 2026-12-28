<script lang="ts">
	import { deleteUserReview } from '#lib/api/admin.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { nextRowFocus, rowId } from './next-row.ts';

	type Props = { reviewId: string; onremoved: () => unknown };

	let { reviewId, onremoved }: Props = $props();

	async function remove() {
		const focusNext = nextRowFocus(reviewId);
		await deleteUserReview(reviewId);
		await onremoved();
		await focusNext();
	}
</script>

{#if session.admin}
	<div id={rowId(reviewId)}>
		<ActionButton
			kind="quiet"
			action={remove}
			question="Remove this review? This cannot be undone."
		>
			Remove review
		</ActionButton>
	</div>
{/if}
