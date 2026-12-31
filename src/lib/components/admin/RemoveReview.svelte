<script lang="ts">
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { page } from '$app/state';
	import { deleteUserReview } from '#lib/api/admin.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { adminOptions } from '#lib/state/admin-options.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { nextRowFocus, rowId } from './next-row.ts';

	type Props = { reviewId: string; about?: string; onremoved: () => unknown };

	let { reviewId, about, onremoved }: Props = $props();

	const onAdminPage = $derived(page.route.id?.startsWith('/admin'));
	const shown = $derived(adminOptions.shown || (session.admin && onAdminPage));

	async function remove() {
		const focusNext = nextRowFocus(reviewId);
		await deleteUserReview(reviewId);
		await onremoved();
		await focusNext();
	}
</script>

{#if shown}
	<div id={rowId(reviewId)}>
		<ActionButton
			icon={Trash2}
			label={about ? `Remove review of ${about}` : 'Remove review'}
			hint="Remove review"
			kind="quiet"
			action={remove}
			question="Remove {about ? `the review of ${about}` : 'this review'}? This cannot be undone."
		>
			Remove review
		</ActionButton>
	</div>
{/if}
