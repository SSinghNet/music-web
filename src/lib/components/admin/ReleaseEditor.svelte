<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { deleteRelease } from '#lib/api/admin-releases.ts';
	import { getRelease, type Release } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import {
		Cluster,
		Disclosure,
		Fact,
		FactList,
		Heading,
		Message,
		Stack
	} from '#lib/components/ui/index.ts';
	import { creditText } from '#lib/api/admin.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import MetadataDiff from './MetadataDiff.svelte';
	import ReleaseArtistsForm from './ReleaseArtistsForm.svelte';
	import ReleaseCovers from './ReleaseCovers.svelte';
	import ReleaseDescriptionForm from './ReleaseDescriptionForm.svelte';
	import ReleaseDetailsForm from './ReleaseDetailsForm.svelte';
	import ReleaseLinksForm from './ReleaseLinksForm.svelte';
	import ReleaseTags from './ReleaseTags.svelte';
	import ReleaseTracksForm from './ReleaseTracksForm.svelte';
	import RematchForm from './RematchForm.svelte';

	let { id }: { id: string } = $props();

	const release = new Latest(untrack(() => () => getRelease(id)));
	let moved = $state.raw<Release>();
	let region = $state<HTMLElement>();
	let edits = $state(0);
	let left = false;

	onDestroy(() => (left = true));

	function showEdit(saved: Release) {
		release.set(saved);
		edits++;
	}

	async function showMove(to: Release) {
		moved = to;
		await restoreFocus([], region);
	}

	async function remove() {
		await deleteRelease(id);
		if (!left) await goto(resolve('/releases'), { replaceState: true });
	}

	async function showTagChange() {
		await release.load();
		edits++;
	}
</script>

<div bind:this={region} tabindex="-1">
	{#if moved}
		<Message>
			Everything moved to <a href={resolve('/admin/releases/[id]', { id: moved.id })}>
				{moved.title}
			</a>.
		</Message>
	{:else}
		<LookedUp latest={release}>
			{#snippet children(current)}
				<Heading level={2}>{current.title}</Heading>
				<p>{creditText(current.artist_credits)}</p>
				<Cluster>
					<a href={resolve('/releases/[id]', { id })}>See the public page</a>
				</Cluster>
				<FactList>
					<Fact term="Release group ID">{current.musicbrainz?.release_group_id}</Fact>
					{#if current.musicbrainz?.edition_id}
						<Fact term="Edition ID">{current.musicbrainz.edition_id}</Fact>
					{/if}
					{#if current.musicbrainz?.recording_id}
						<Fact term="Recording ID">{current.musicbrainz.recording_id}</Fact>
					{/if}
				</FactList>
				<section>
					<Heading level={2}>Covers</Heading>
					<ReleaseCovers releaseId={id} onchange={release.load} />
				</section>
				<section>
					<Heading level={2}>Tags</Heading>
					<ReleaseTags release={current} onchange={showTagChange} />
				</section>
				<section>
					<Heading level={2}>Update from MusicBrainz</Heading>
					{#key edits}
						<MetadataDiff releaseId={id} onapplied={(saved) => release.set(saved)} />
					{/key}
				</section>
				<section>
					<Heading level={2}>Edit by hand</Heading>
					<Stack>
						<Disclosure title="Details" level={3}>
							<ReleaseDetailsForm release={current} onsaved={showEdit} />
						</Disclosure>
						<Disclosure title="Artists" level={3}>
							<ReleaseArtistsForm release={current} onsaved={showEdit} />
						</Disclosure>
						<Disclosure title="Tracks and length" level={3}>
							<ReleaseTracksForm release={current} onsaved={showEdit} />
						</Disclosure>
						<Disclosure title="Links" level={3}>
							<ReleaseLinksForm release={current} onsaved={showEdit} />
						</Disclosure>
						<Disclosure title="Description" level={3}>
							<ReleaseDescriptionForm release={current} onsaved={showEdit} />
						</Disclosure>
					</Stack>
				</section>
				<Disclosure title="Fix a wrong match" level={2}>
					<RematchForm release={current} onmoved={showMove} />
				</Disclosure>
				<section>
					<Heading level={2}>Delete</Heading>
					<ActionButton
						action={remove}
						question="Delete {current.title}? Its new music entries become dismissed pending items."
					>
						Delete release
					</ActionButton>
				</section>
			{/snippet}
		</LookedUp>
	{/if}
</div>
