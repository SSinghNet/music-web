<script lang="ts">
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import type { Review } from '#lib/api/library.ts';
	import { Dialog, IconButton } from '#lib/components/ui/index.ts';
	import ReviewEditor from './ReviewEditor.svelte';

	type Props = {
		releaseId: string;
		review?: Review;
		message?: string;
		onchange: (review?: Review) => Promise<void>;
	};

	let { releaseId, review, message = $bindable(''), onchange }: Props = $props();

	const uid = $props.id();

	let open = $state(false);
	let outcome = '';

	function setOpen(value: boolean) {
		if (value) outcome = '';
		open = value;
		message = value ? '' : outcome;
	}

	async function change(changed?: Review) {
		await onchange(changed);
		outcome = changed ? 'Review saved.' : 'Review deleted.';
		if (!open) message = outcome;
	}
</script>

<IconButton
	id={uid}
	icon={SquarePen}
	label={review ? 'Edit your review' : 'Write a review'}
	text="Review"
	onclick={() => setOpen(true)}
/>
<Dialog
	title="Your review"
	wide
	full
	bind:open={() => open, setOpen}
	returnFocus={() => document.getElementById(uid)}
>
	<ReviewEditor {releaseId} {review} onchange={change} onfinish={() => setOpen(false)} />
</Dialog>
