<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { listCandidates, resolvePending, type PendingItem } from '#lib/api/admin-pending.ts';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import { referenceKey } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, Collection, Message, Section, TextField } from '#lib/components/ui/index.ts';
	import CandidateCard from './CandidateCard.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import MetadataSearch from './MetadataSearch.svelte';
	import { pendingMetadataType } from './metadata-type.ts';
	import { needsScore } from './pending.ts';
	import { busyMessage, emptyReference, lookupWaiting, referenceFields } from './reference.ts';
	import ReferenceFields from './ReferenceFields.svelte';
	import Sections from './Sections.svelte';

	type Props = {
		item: PendingItem;
		onresolved: (release: Release) => void;
	};

	let { item, onresolved }: Props = $props();

	const uid = $props.id();

	const matched = $derived(item.release_id !== '');
	const asksScore = $derived(needsScore(item));
	const suggestion = untrack(() =>
		[item.original?.title, ...(item.original?.artists ?? [])]
			.filter(Boolean)
			.join(' ')
			.slice(0, 200)
	);

	const candidates = untrack(() =>
		matched ? undefined : new Latest(() => listCandidates(item.id))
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

<Sections>
	{#if candidates}
		<Section title="Candidates from MusicBrainz">
			<LookedUp latest={candidates} waiting={lookupWaiting} busy={busyMessage}>
				{#snippet children(found)}
					{#if found.length > 0}
						<Collection
							items={found}
							key={(candidate) => referenceKey(candidate.musicbrainz)}
							label="Candidates"
							rows
						>
							{#snippet item(candidate)}
								<CandidateCard {candidate} matched>{@render actions(candidate)}</CandidateCard>
							{/snippet}
						</Collection>
					{:else}
						<p>No candidates. MusicBrainz may not list this release yet.</p>
					{/if}
					<div>
						<Button busy={candidates.loading} onclick={candidates.load}>
							Look for candidates again
						</Button>
					</div>
				{/snippet}
			</LookedUp>
		</Section>
		<Section title="Search MusicBrainz">
			<MetadataSearch {suggestion} startType={pendingMetadataType(item)} {actions} />
		</Section>
	{/if}
	<Section title="Resolve">
		<ActionForm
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
				<Message>{chosen ? `Chosen: ${chosen}` : ''}</Message>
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
		</ActionForm>
	</Section>
</Sections>
