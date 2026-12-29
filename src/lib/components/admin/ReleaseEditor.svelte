<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { deleteRelease } from '#lib/api/admin-releases.ts';
	import { getRelease, type Release } from '#lib/api/catalog.ts';
	import { ReleaseCover } from '#lib/components/catalog/index.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import {
		Heading,
		Columns,
		Disclosure,
		Fact,
		FactList,
		Message,
		Section,
		Stack
	} from '#lib/components/ui/index.ts';
	import { smallCover } from '#lib/covers.ts';
	import { creditText } from '#lib/api/admin.ts';
	import EditorHeader from './EditorHeader.svelte';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import MetadataDiff from './MetadataDiff.svelte';
	import ReleaseArtistsForm from './ReleaseArtistsForm.svelte';
	import ReleaseCovers from './ReleaseCovers.svelte';
	import ReleaseDescriptionForm from './ReleaseDescriptionForm.svelte';
	import ReleaseDetailsForm from './ReleaseDetailsForm.svelte';
	import ReleaseLabelsForm from './ReleaseLabelsForm.svelte';
	import ReleaseLinksForm from './ReleaseLinksForm.svelte';
	import ReleaseTags from './ReleaseTags.svelte';
	import ReleaseTracksForm from './ReleaseTracksForm.svelte';
	import RematchForm from './RematchForm.svelte';

	let { id }: { id: string } = $props();

	const release = new Latest(untrack(() => () => getRelease(id)));
	const parents = [
		{ name: 'Admin', href: resolve('/admin') },
		{ name: 'Releases', href: resolve('/releases') }
	];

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
	{#if moved || !release.value}<Heading level={1}>Edit release</Heading>{/if}
	{#if moved}
		<Message>
			Everything moved to <a href={resolve('/admin/releases/[id]', { id: moved.id })}>
				{moved.title}
			</a>.
		</Message>
	{:else}
		<LookedUp latest={release}>
			{#snippet children(current)}
				<EditorHeader
					kind="Edit release"
					title={current.title}
					note={creditText(current.artist_credits)}
					{parents}
				>
					{#snippet image()}
						<ReleaseCover src={smallCover(current)} type={current.type} />
					{/snippet}
					<a href={resolve('/releases/[id]', { id })}>See the public page</a>
				</EditorHeader>
				<Columns>
					{#snippet side()}
						<Section title="Tags">
							<ReleaseTags release={current} onchange={showTagChange} />
						</Section>
						<Section title="MusicBrainz IDs">
							<FactList>
								<Fact term="Release group ID">{current.musicbrainz?.release_group_id}</Fact>
								{#if current.musicbrainz?.edition_id}
									<Fact term="Edition ID">{current.musicbrainz.edition_id}</Fact>
								{/if}
								{#if current.musicbrainz?.recording_id}
									<Fact term="Recording ID">{current.musicbrainz.recording_id}</Fact>
								{/if}
							</FactList>
						</Section>
					{/snippet}
					<Section title="Covers">
						<ReleaseCovers releaseId={id} onchange={release.load} />
					</Section>
					<Section title="Update from MusicBrainz">
						{#key edits}
							<MetadataDiff releaseId={id} onapplied={(saved) => release.set(saved)} />
						{/key}
					</Section>
					<Section title="Edit by hand">
						<Stack>
							<Disclosure title="Details" level={3}>
								<ReleaseDetailsForm release={current} onsaved={showEdit} />
							</Disclosure>
							<Disclosure title="Artists" level={3}>
								<ReleaseArtistsForm release={current} onsaved={showEdit} />
							</Disclosure>
							<Disclosure title="Labels" level={3}>
								<ReleaseLabelsForm release={current} onsaved={showEdit} />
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
					</Section>
					<Disclosure title="Fix a wrong match" level={2}>
						<RematchForm release={current} onmoved={showMove} />
					</Disclosure>
					<Section title="Delete">
						<ActionButton
							action={remove}
							question="Delete {current.title}? Its new music entries become dismissed pending items."
						>
							Delete release
						</ActionButton>
					</Section>
				</Columns>
			{/snippet}
		</LookedUp>
	{/if}
</div>
