<script lang="ts">
	import { tick } from 'svelte';
	import { rematchRelease } from '#lib/api/admin-releases.ts';
	import { creditText, type MetadataCandidate } from '#lib/api/admin.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, Message, Stack } from '#lib/components/ui/index.ts';
	import MetadataSearch from './MetadataSearch.svelte';
	import { emptyReference, lookupWaiting, referenceFields } from './reference.ts';
	import ReferenceFields from './ReferenceFields.svelte';

	type Props = { release: Release; onmoved: (release: Release) => void };

	let { release, onmoved }: Props = $props();

	const uid = $props.id();

	let reference = $state(emptyReference());
	let chosen = $state('');

	async function choose(candidate: MetadataCandidate) {
		if (!candidate.musicbrainz) return;
		reference = { ...candidate.musicbrainz };
		chosen = candidate.title;
		await tick();
		document.getElementById(uid)?.focus();
	}
</script>

<Stack>
	<p>
		Use this when the release is matched to the wrong MusicBrainz release. These move to the right
		one:
	</p>
	<ul>
		<li>every user's review, listened mark and listen list entry</li>
		<li>its places in lists</li>
		<li>its new music entries</li>
		<li>its tags added by hand</li>
		<li>its link to an album from the old site</li>
		<li>its pending items, except a missing cover</li>
	</ul>
	<p>
		Then this release is deleted, with its tags from MusicBrainz, its cover and its edits. If an
		admin added a cover to it, the release stays without the things that moved.
	</p>
	<p>
		Nothing moves if a user reviewed both releases, or a list contains both. Remove one of each
		first.
	</p>
	<MetadataSearch suggestion="{release.title} {creditText(release.artist_credits)}">
		{#snippet actions(candidate)}
			<Button aria-label="Choose {candidate.title}" onclick={() => choose(candidate)}>
				Choose
			</Button>
		{/snippet}
	</MetadataSearch>
	<ActionForm
		label="Rematch"
		submitLabel="Move to this release"
		action={async () => onmoved(await rematchRelease(release.id, reference))}
		question="Move everything from {release.title} to the other release? This cannot be undone."
		waiting={lookupWaiting}
		fields={referenceFields}
	>
		<Message>{chosen ? `Chosen: ${chosen}` : ''}</Message>
		<ReferenceFields id={uid} bind:reference />
	</ActionForm>
</Stack>
