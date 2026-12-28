<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { resolvePending, type PendingDetail } from '#lib/api/admin-pending.ts';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import { referenceKey } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import {
		Button,
		Collection,
		Heading,
		Message,
		Stack,
		TextField
	} from '#lib/components/ui/index.ts';
	import AdminForm from './AdminForm.svelte';
	import CandidateCard from './CandidateCard.svelte';
	import MetadataSearch from './MetadataSearch.svelte';
	import { needsScore } from './pending.ts';
	import { emptyReference, lookupWaiting, referenceFields } from './reference.ts';
	import ReferenceFields from './ReferenceFields.svelte';

	type Props = {
		detail: PendingDetail;
		looking: boolean;
		onlookagain: () => void;
		onresolved: (release: Release) => void;
	};

	let { detail, looking, onlookagain, onresolved }: Props = $props();

	const uid = $props.id();

	const item = $derived(detail.item);
	const matched = $derived(item.release_id !== '');
	const asksScore = $derived(needsScore(item));
	const suggestion = untrack(() =>
		[detail.item.original?.title, ...(detail.item.original?.artists ?? [])]
			.filter(Boolean)
			.join(' ')
			.slice(0, 200)
	);

	let reference = $state(emptyReference());
	let chosen = $state('');
	let score = $state<number | null>(null);

	async function choose(candidate: MetadataCandidate) {
		if (!candidate.musicbrainz) return;
		reference = { ...candidate.musicbrainz };
		chosen = candidate.title;
		await tick();
		document.getElementById(uid)?.focus();
	}

	async function save() {
		onresolved(
			await resolvePending(
				item.id,
				matched ? undefined : reference,
				asksScore ? (score ?? undefined) : undefined
			)
		);
	}
</script>

{#snippet actions(candidate: MetadataCandidate)}
	<Button aria-label="Choose {candidate.title}" onclick={() => choose(candidate)}>Choose</Button>
{/snippet}

<Stack>
	{#if !matched}
		<section>
			<Heading level={3}>Candidates from MusicBrainz</Heading>
			<Stack>
				{#if detail.candidates.length > 0}
					<Collection
						items={detail.candidates}
						key={(candidate) => referenceKey(candidate.musicbrainz)}
						label="Candidates"
					>
						{#snippet item(candidate)}
							<CandidateCard {candidate} matched>{@render actions(candidate)}</CandidateCard>
						{/snippet}
					</Collection>
				{:else if !looking && detail.candidates_unavailable}
					<Message kind="error">
						MusicBrainz could not be asked for candidates. It is often busy. Try again.
					</Message>
				{:else if !looking}
					<p>No candidates. MusicBrainz may not list this release yet.</p>
				{/if}
				<div>
					<Button disabled={looking} onclick={onlookagain}>
						{detail.candidates_unavailable ? 'Try again' : 'Look for candidates again'}
					</Button>
				</div>
			</Stack>
		</section>
		<section>
			<Heading level={3}>Search MusicBrainz</Heading>
			<MetadataSearch {suggestion} {actions} />
		</section>
	{/if}
	<section>
		<Heading level={3}>Resolve</Heading>
		<AdminForm
			label="Resolve"
			submitLabel="Resolve"
			action={save}
			question="Resolve this item? This cannot be undone."
			waiting={matched ? undefined : lookupWaiting}
			fields={{ ...referenceFields, score: 'Score' }}
		>
			{#if !matched}
				<p>
					Choose a release above, or enter its IDs. Without an edition ID, the item is matched to
					the original release.
				</p>
				{#if chosen}<Message>Chosen: {chosen}</Message>{/if}
				<ReferenceFields id={uid} bind:reference />
			{/if}
			{#if asksScore}
				<p>The old review has no score, so it needs one.</p>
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
			{/if}
		</AdminForm>
	</section>
</Stack>
