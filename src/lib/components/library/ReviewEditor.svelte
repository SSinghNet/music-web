<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { deleteReview, putReview, type Review } from '#lib/api/library.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Heading, Message, TextArea, TextField } from '#lib/components/ui/index.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import { restoreFocus } from './focus.ts';
	import { keepReviewDraft, reviewDraft } from './review-drafts.ts';

	type Props = {
		releaseId: string;
		review?: Review;
		onchange: (review?: Review) => Promise<void>;
	};

	let { releaseId, review, onchange }: Props = $props();

	const uid = $props.id();

	const author = untrack(() => session.profile?.id ?? '');
	let score = $derived(review?.score ?? null);
	let text = $derived(review?.text_markdown ?? '');
	let deletions = $state(0);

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
	}

	async function remove() {
		await deleteReview(releaseId);
		deletions++;
		await onchange(undefined);
		await restoreFocus([uid]);
	}
</script>

<section>
	<Heading level={3}>Your review</Heading>
	{#key deletions}
		<ActionForm
			label="Your review"
			submitLabel="Save review"
			doneMessage="Review saved."
			action={save}
			fields={{ score: 'Score', text_markdown: 'Review' }}
		>
			<TextField
				id={uid}
				label="Score, 0 to 100"
				name="score"
				type="number"
				min={0}
				max={100}
				step={1}
				required
				bind:value={score}
			/>
			<TextArea label="Review, in Markdown (optional)" name="text_markdown" bind:value={text} />
			{#snippet actions()}
				{#if review}
					<ActionButton action={remove} question="Delete your review?">Delete review</ActionButton>
				{/if}
			{/snippet}
		</ActionForm>
	{/key}
	<Message>{!review && deletions > 0 ? 'Review deleted.' : ''}</Message>
</section>
