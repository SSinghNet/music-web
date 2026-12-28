<script lang="ts">
	import { deleteReview, putReview, type Review } from '#lib/api/library.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Heading, Message, TextArea, TextField } from '#lib/components/ui/index.ts';
	import { restoreFocus } from './focus.ts';

	type Props = {
		releaseId: string;
		review?: Review;
		onchange: (review?: Review) => Promise<void>;
	};

	let { releaseId, review, onchange }: Props = $props();

	const uid = $props.id();

	let score = $derived(review?.score ?? null);
	let text = $derived(review?.text_markdown ?? '');
	let deletions = $state(0);

	async function save() {
		if (score === null) return;
		await onchange(await putReview(releaseId, score, text));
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
		</ActionForm>
	{/key}
	{#if review}
		<ActionButton action={remove} question="Delete your review?">Delete review</ActionButton>
	{:else if deletions > 0}
		<Message>Review deleted.</Message>
	{/if}
</section>
