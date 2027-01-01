<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { deleteReview, putReview, type Review } from '#lib/api/library.ts';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Message, Stack, TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import MarkdownEditor from './MarkdownEditor.svelte';
	import { keepReviewDraft, reviewDraft } from './review-drafts.ts';

	type Props = {
		releaseId: string;
		review?: Review;
		onchange: (review?: Review) => Promise<void>;
		onfinish?: () => void;
	};

	let { releaseId, review, onchange, onfinish }: Props = $props();

	const author = untrack(() => session.profile?.id ?? '');
	let score = $derived(review?.score ?? null);
	let text = $derived(review?.text_markdown ?? '');

	const draft = untrack(() => reviewDraft(author, releaseId));
	if (draft) {
		score = draft.score;
		text = draft.text;
	}

	$effect(() => {
		const changed = score !== (review?.score ?? null) || text !== (review?.text_markdown ?? '');
		keepReviewDraft(author, releaseId, changed ? { score, text } : undefined);
	});

	async function save() {
		if (score === null) return;
		const sent = { score, text };
		const saved = await putReview(releaseId, sent.score, sent.text);
		const typed = { score, text };
		const shown = onchange(saved);
		await tick();
		if (typed.score !== sent.score) score = typed.score;
		if (typed.text !== sent.text) text = typed.text;
		await shown;
		if (score === sent.score && text === sent.text) onfinish?.();
	}

	async function remove() {
		await deleteReview(releaseId);
		await onchange(undefined);
		onfinish?.();
	}
</script>

{#if review?.text_cut}
	<Stack>
		<Message kind="error">
			Only the start of your review was loaded, so it cannot be edited here.
		</Message>
		<div><a href={resolve('/reviews/[id]', { id: review.id })}>Open review</a></div>
	</Stack>
{:else}
	<ActionForm
		label="Your review"
		submitLabel="Save review"
		doneMessage="Review saved."
		action={save}
		fields={{ score: 'Score', text_markdown: 'Review' }}
	>
		<TextField
			label="Score, 0 to 100"
			name="score"
			type="number"
			min={0}
			max={100}
			step={1}
			required
			bind:value={score}
		/>
		<MarkdownEditor label="Review (optional)" name="text_markdown" bind:value={text} />
		{#snippet actions()}
			{#if review}
				<ActionButton
					icon={Trash2}
					label="Delete review"
					kind="quiet"
					action={remove}
					question="Delete your review?"
				/>
			{/if}
		{/snippet}
	</ActionForm>
{/if}
