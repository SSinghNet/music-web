<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { getRelease, type Release } from '#lib/api/catalog.ts';
	import { Cluster, Fact, FactList, Heading, Message, Stack } from '#lib/components/ui/index.ts';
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
	import RematchForm from './RematchForm.svelte';

	let { id }: { id: string } = $props();

	const release = new Latest(untrack(() => () => getRelease(id)));
	let moved = $state.raw<Release>();
	let edits = $state(0);

	function showEdit(saved: Release) {
		release.set(saved);
		edits++;
	}

	async function showTagChange() {
		await release.load();
		edits++;
	}
</script>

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
					<section>
						<Heading level={3}>Details</Heading>
						<ReleaseDetailsForm release={current} onsaved={showEdit} />
					</section>
					<section>
						<Heading level={3}>Artists</Heading>
						<ReleaseArtistsForm release={current} onsaved={showEdit} />
					</section>
					<section>
						<Heading level={3}>Links</Heading>
						<ReleaseLinksForm release={current} onsaved={showEdit} />
					</section>
					<section>
						<Heading level={3}>Description</Heading>
						<ReleaseDescriptionForm release={current} onsaved={showEdit} />
					</section>
				</Stack>
			</section>
			<section>
				<Heading level={2}>Fix a wrong match</Heading>
				<RematchForm release={current} onmoved={(release) => (moved = release)} />
			</section>
		{/snippet}
	</LookedUp>
{/if}
