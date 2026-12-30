<script lang="ts">
	import { resolve } from '$app/paths';
	import type { MetadataCandidate } from '#lib/api/admin.ts';
	import AddRelease from '#lib/components/admin/AddRelease.svelte';
	import ArtistEdits from '#lib/components/admin/ArtistEdits.svelte';
	import ArtistForm from '#lib/components/admin/ArtistForm.svelte';
	import ArtistPhoto from '#lib/components/admin/ArtistPhoto.svelte';
	import CandidateCard from '#lib/components/admin/CandidateCard.svelte';
	import DateFields from '#lib/components/admin/DateFields.svelte';
	import EditionPicker from '#lib/components/admin/EditionPicker.svelte';
	import EditorHeader from '#lib/components/admin/EditorHeader.svelte';
	import FormRow from '#lib/components/admin/FormRow.svelte';
	import Table from '#lib/components/admin/Table.svelte';
	import {
		AddReleaseForm,
		AdminArtistLink,
		AdminOnly,
		AdminRecordLabelLink,
		AdminReleaseLink,
		ArtistEditor,
		IngestStatus,
		MetadataResults,
		MetadataTypeSelect,
		pendingChoices,
		PendingEditor,
		PendingItems,
		PendingQueue,
		QueueFailures,
		RecordLabelEditor,
		ReleaseEditor,
		RemoveReview,
		Reviews,
		ScrapeJobs,
		SearchForm,
		Sections,
		TagEditor,
		TagList,
		UserEditor,
		Users
	} from '#lib/components/admin/index.ts';
	import { Latest } from '#lib/components/admin/latest.svelte.ts';
	import LookedUp from '#lib/components/admin/LookedUp.svelte';
	import MetadataDiff from '#lib/components/admin/MetadataDiff.svelte';
	import MetadataSearch from '#lib/components/admin/MetadataSearch.svelte';
	import NewUserForm from '#lib/components/admin/NewUserForm.svelte';
	import PendingCard from '#lib/components/admin/PendingCard.svelte';
	import PendingFilterForm from '#lib/components/admin/PendingFilterForm.svelte';
	import QueueFailureCard from '#lib/components/admin/QueueFailureCard.svelte';
	import { emptyReference } from '#lib/components/admin/reference.ts';
	import ReferenceFields from '#lib/components/admin/ReferenceFields.svelte';
	import ReleaseArtistsForm from '#lib/components/admin/ReleaseArtistsForm.svelte';
	import ReleaseCovers from '#lib/components/admin/ReleaseCovers.svelte';
	import ReleaseDescriptionForm from '#lib/components/admin/ReleaseDescriptionForm.svelte';
	import ReleaseDetailsForm from '#lib/components/admin/ReleaseDetailsForm.svelte';
	import ReleaseLabelsForm from '#lib/components/admin/ReleaseLabelsForm.svelte';
	import ReleaseLinksForm from '#lib/components/admin/ReleaseLinksForm.svelte';
	import ReleaseTags from '#lib/components/admin/ReleaseTags.svelte';
	import ReleaseTracksForm from '#lib/components/admin/ReleaseTracksForm.svelte';
	import RematchForm from '#lib/components/admin/RematchForm.svelte';
	import ResolveForm from '#lib/components/admin/ResolveForm.svelte';
	import RetryEscalated from '#lib/components/admin/RetryEscalated.svelte';
	import ReviewCard from '#lib/components/admin/ReviewCard.svelte';
	import ScrapeJobCard from '#lib/components/admin/ScrapeJobCard.svelte';
	import UserCard from '#lib/components/admin/UserCard.svelte';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import X from '@lucide/svelte/icons/x';
	import {
		Avatar,
		Button,
		IconButton,
		Message,
		Section,
		TextField
	} from '#lib/components/ui/index.ts';
	import { fail, latestOf, nothing, pagerOf, succeed, wait } from './fakes.ts';
	import { pressed } from './pressed.ts';
	import { emptyId, failingId, waitingId } from './sample-answers.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'admin';
	const reference = data.candidate.musicbrainz ?? emptyReference();
	const noChoices = pendingChoices(new URLSearchParams());
	const someChoices = pendingChoices(
		new URLSearchParams(
			'q=sample&kind=cover&status=escalated&source=sample-magazine&from=2026-01-31'
		)
	);
	const { sources } = data;

	const parents = [{ name: 'Admin', href: resolve('/admin') }];

	let query = $state('');
	let metadataType = $state('all');
	let filled = $state({ ...reference });
	let empty = $state(emptyReference());
	let date = $state({ year: 2026, month: 12, day: null });
</script>

{#snippet choose(candidate: MetadataCandidate)}
	<Button aria-label="Choose {candidate.title}">Choose</Button>
{/snippet}

<Sample {folder} name="AddRelease">
	<AddRelease {reference} title="Sample Album" />
</Sample>

<Sample {folder} name="AddReleaseForm">
	<AddReleaseForm />
</Sample>

<Sample {folder} name="AdminArtistLink">
	<State label="For you now (shown only to the admin)">
		<AdminArtistLink artistId="sample-1" />
	</State>
	<State label="For the admin">
		<a href={resolve('/admin/artists/[id]', { id: 'sample-1' })}>Edit this artist</a>
	</State>
</Sample>

<Sample {folder} name="AdminOnly">
	<State label="For you now"><AdminOnly><p>You are signed in as the admin.</p></AdminOnly></State>
	<State label="Signed in, not the admin">
		<Message>This page is only for the admin.</Message>
	</State>
</Sample>

<Sample {folder} name="AdminRecordLabelLink">
	<State label="For you now (shown only to the admin)">
		<AdminRecordLabelLink labelId="sample-label-1" />
	</State>
	<State label="For the admin">
		<a href={resolve('/admin/labels/[id]', { id: 'sample-label-1' })}>Edit this label</a>
	</State>
</Sample>

<Sample {folder} name="AdminReleaseLink">
	<State label="For you now (shown only to the admin)">
		<AdminReleaseLink releaseId="sample-release" />
	</State>
	<State label="For the admin">
		<a href={resolve('/admin/releases/[id]', { id: 'sample-release' })}>Edit this release</a>
	</State>
</Sample>

<Sample {folder} name="ArtistEditor">
	<ArtistEditor id="sample-1" />
</Sample>

<Sample {folder} name="ArtistEdits">
	<State label="Edited by hand">
		<ArtistEdits
			artistId="sample-1"
			fields={['ARTIST_FIELD_NAME', 'ARTIST_FIELD_BIO', 'ARTIST_FIELD_IMAGE']}
			onreset={nothing}
		/>
	</State>
	<State label="Not edited">
		<ArtistEdits artistId="sample-1" fields={[]} onreset={nothing} />
	</State>
</Sample>

<Sample {folder} name="ArtistForm">
	<State label="Filled in"><ArtistForm artist={data.fullArtist} onsaved={nothing} /></State>
	<State label="Empty bio"><ArtistForm artist={data.bareArtist} onsaved={nothing} /></State>
</Sample>

<Sample {folder} name="ArtistPhoto">
	<State label="With a photo"><ArtistPhoto artist={data.fullArtist} onchange={nothing} /></State>
	<State label="Without a photo"><ArtistPhoto artist={data.bareArtist} onchange={nothing} /></State>
</Sample>

<Sample {folder} name="CandidateCard">
	<States of={data.candidates}>
		{#snippet show(candidate)}
			<CandidateCard {candidate} matched>{@render choose(candidate)}</CandidateCard>
		{/snippet}
	</States>
</Sample>

<Sample {folder} name="DateFields">
	<DateFields legend="Release date" name="sample_date" bind:date />
</Sample>

<Sample {folder} name="EditorHeader">
	<State label="With a picture and actions">
		<EditorHeader kind="Edit user" title="Sample User" note="sample" {parents}>
			{#snippet image()}<Avatar src={data.squareImage} alt="" name="Sample User" />{/snippet}
			{#snippet actions()}<Button>Retry now</Button><Button>Dismiss</Button>{/snippet}
			<a href={resolve('/releases')}>See the public page</a>
		</EditorHeader>
	</State>
	<State label="Long text">
		<EditorHeader kind="Edit tag" title={data.longText} {parents} />
	</State>
</Sample>

<Sample {folder} name="FormRow">
	<State label="With a legend">
		<FormRow legend="Link 1">
			<TextField label="Type" name="sample_type" value="stream" />
			<TextField label="Address" name="sample_address" value="https://example.com" />
			{#snippet actions()}<IconButton icon={X} label="Remove link 1" kind="quiet" />{/snippet}
		</FormRow>
	</State>
	<State label="Labels only for screen readers">
		<FormRow>
			<TextField label="Title of track 1" name="sample_track" value="Sample Track" />
			<TextField label="Length of track 1" name="sample_length" value="3:05" />
			{#snippet actions()}<IconButton icon={X} label="Remove track 1" kind="quiet" />{/snippet}
		</FormRow>
	</State>
</Sample>

<Sample {folder} name="EditionPicker">
	<State label="Normal"><EditionPicker releaseGroupId="sample-group" onchoose={nothing} /></State>
	<State label="Empty"><EditionPicker releaseGroupId={emptyId} onchoose={nothing} /></State>
	<State label="Loading"><EditionPicker releaseGroupId={waitingId} onchoose={nothing} /></State>
	<State label="Error"><EditionPicker releaseGroupId={failingId} onchoose={nothing} /></State>
</Sample>

<Sample {folder} name="IngestStatus">
	<IngestStatus />
</Sample>

<Sample {folder} name="LookedUp">
	<State label="Loading">
		<LookedUp latest={new Latest(wait)}>{#snippet children()}{/snippet}</LookedUp>
	</State>
	<State label="Error">
		<LookedUp latest={new Latest(fail)}>{#snippet children()}{/snippet}</LookedUp>
	</State>
	<State label="Loaded">
		<LookedUp latest={latestOf('The value.')}>
			{#snippet children(value)}<p>{value}</p>{/snippet}
		</LookedUp>
	</State>
</Sample>

<Sample {folder} name="MetadataDiff">
	<div {@attach pressed}>
		<State label="Normal"><MetadataDiff releaseId="sample-release" onapplied={nothing} /></State>
	</div>
	<div {@attach pressed}>
		<State label="Empty"><MetadataDiff releaseId={emptyId} onapplied={nothing} /></State>
	</div>
	<div {@attach pressed}>
		<State label="Loading"><MetadataDiff releaseId={waitingId} onapplied={nothing} /></State>
	</div>
	<div {@attach pressed}>
		<State label="Error"><MetadataDiff releaseId={failingId} onapplied={nothing} /></State>
	</div>
</Sample>

<Sample {folder} name="MetadataResults">
	<State label="Normal"><MetadataResults query="sample" actions={choose} /></State>
	<State label="Only artists">
		<MetadataResults query="sample" type="artist" actions={choose} />
	</State>
	<State label="Empty"><MetadataResults query={emptyId} actions={choose} /></State>
</Sample>

<Sample {folder} name="MetadataSearch">
	<MetadataSearch suggestion="Sample Album" actions={choose} />
</Sample>

<Sample {folder} name="MetadataTypeSelect">
	<State label="With artists">
		<MetadataTypeSelect artists bind:value={metadataType} onchange={nothing} />
	</State>
	<State label="Only releases">
		<MetadataTypeSelect name="release_type" bind:value={metadataType} onchange={nothing} />
	</State>
</Sample>

<Sample {folder} name="NewUserForm">
	<NewUserForm oncreated={succeed} />
</Sample>

<Sample {folder} name="PendingCard">
	<States of={data.pendingItems}>
		{#snippet show(item)}<PendingCard {item} onchange={succeed} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="PendingEditor">
	{#each Object.entries(data.pendingItems) as [label, { id }] (id)}
		<State {label}><PendingEditor {id} /></State>
	{/each}
</Sample>

<Sample {folder} name="PendingFilterForm">
	<State label="Nothing chosen">
		<PendingFilterForm choices={noChoices} {sources} />
	</State>
	<State label="With choices">
		<PendingFilterForm choices={someChoices} {sources} />
	</State>
</Sample>

<Sample {folder} name="PendingItems">
	<PendingItems items={pagerOf(Object.values(data.pendingItems))} />
</Sample>

<Sample {folder} name="PendingQueue">
	<PendingQueue choices={noChoices} />
</Sample>

<Sample {folder} name="QueueFailureCard">
	<States of={data.queueFailures}>
		{#snippet show(failure)}<QueueFailureCard {failure} onretry={succeed} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="QueueFailures">
	<State label="With failures"><QueueFailures kind="BACKGROUND_QUEUE_KIND_SMALL_COVERS" /></State>
	<State label="Empty"><QueueFailures kind="BACKGROUND_QUEUE_KIND_COVERS" /></State>
</Sample>

<Sample {folder} name="RecordLabelEditor">
	<RecordLabelEditor id="sample-label-1" />
</Sample>

<Sample {folder} name="ReferenceFields">
	<State label="Filled in"><ReferenceFields bind:reference={filled} /></State>
	<State label="Empty"><ReferenceFields bind:reference={empty} /></State>
</Sample>

<Sample {folder} name="ReleaseArtistsForm">
	<ReleaseArtistsForm release={data.fullRelease} onsaved={nothing} />
</Sample>

<Sample {folder} name="ReleaseCovers">
	<State label="Normal"><ReleaseCovers releaseId="sample-release" onchange={succeed} /></State>
	<State label="Empty"><ReleaseCovers releaseId={emptyId} onchange={succeed} /></State>
	<State label="Loading"><ReleaseCovers releaseId={waitingId} onchange={succeed} /></State>
	<State label="Error"><ReleaseCovers releaseId={failingId} onchange={succeed} /></State>
</Sample>

<Sample {folder} name="ReleaseDescriptionForm">
	<State label="Filled in">
		<ReleaseDescriptionForm release={data.fullRelease} onsaved={nothing} />
	</State>
	<State label="Empty">
		<ReleaseDescriptionForm release={data.bareRelease} onsaved={nothing} />
	</State>
</Sample>

<Sample {folder} name="ReleaseDetailsForm">
	<State label="Release"><ReleaseDetailsForm release={data.fullRelease} onsaved={nothing} /></State>
	<State label="Track"><ReleaseDetailsForm release={data.bareRelease} onsaved={nothing} /></State>
</Sample>

<Sample {folder} name="ReleaseEditor">
	<ReleaseEditor id="sample-release" />
</Sample>

<Sample {folder} name="ReleaseLabelsForm">
	<State label="Labels"><ReleaseLabelsForm release={data.fullRelease} onsaved={nothing} /></State>
	<State label="No labels">
		<ReleaseLabelsForm release={data.bareRelease} onsaved={nothing} />
	</State>
</Sample>

<Sample {folder} name="ReleaseLinksForm">
	<State label="Links"><ReleaseLinksForm release={data.fullRelease} onsaved={nothing} /></State>
	<State label="No links"><ReleaseLinksForm release={data.bareRelease} onsaved={nothing} /></State>
</Sample>

<Sample {folder} name="ReleaseTags">
	<State label="Tags"><ReleaseTags release={data.fullRelease} onchange={succeed} /></State>
	<State label="No tags"><ReleaseTags release={data.bareRelease} onchange={succeed} /></State>
</Sample>

<Sample {folder} name="ReleaseTracksForm">
	<State label="Tracks"><ReleaseTracksForm release={data.fullRelease} onsaved={nothing} /></State>
	<State label="No tracks">
		<ReleaseTracksForm release={data.bareRelease} onsaved={nothing} />
	</State>
</Sample>

<Sample {folder} name="RematchForm">
	<RematchForm release={data.fullRelease} onmoved={nothing} />
</Sample>

<Sample {folder} name="RemoveReview">
	<State label="For you now (shown only to the admin)">
		<RemoveReview reviewId="sample-review" onremoved={nothing} />
	</State>
	<State label="For the admin">
		<ActionButton action={succeed} question="Remove this review? This cannot be undone.">
			Remove review
		</ActionButton>
	</State>
</Sample>

<Sample {folder} name="ResolveForm">
	<State label="With candidates">
		<ResolveForm item={data.pendingItem} onresolved={nothing} />
	</State>
	<State label="No candidates">
		<ResolveForm item={{ ...data.pendingItem, id: emptyId }} onresolved={nothing} />
	</State>
	<State label="Only asks for a score">
		<ResolveForm item={data.pendingReview} onresolved={nothing} />
	</State>
</Sample>

<Sample {folder} name="RetryEscalated">
	<RetryEscalated {sources} onretried={succeed} />
</Sample>

<Sample {folder} name="ReviewCard">
	<States of={data.reviews}>
		{#snippet show(review)}<ReviewCard {review} onremoved={nothing} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="Reviews">
	<State label="Normal"><Reviews /></State>
	<State label="Nothing found"><Reviews query={emptyId} /></State>
</Sample>

<Sample {folder} name="ScrapeJobCard">
	<States of={data.scrapeJobs}>
		{#snippet show(job)}<ScrapeJobCard {job} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ScrapeJobs">
	<ScrapeJobs />
</Sample>

<Sample {folder} name="SearchForm">
	<SearchForm label="Find samples" submitLabel="Find" name="sample_search" bind:value={query} />
</Sample>

<Sample {folder} name="Sections">
	<Sections>
		<Section title="First section"><p>Some text.</p></Section>
		<Section title="Second section"><p>Some text.</p></Section>
	</Sections>
</Sample>

<Sample {folder} name="Table">
	<Table>
		<thead><tr><th scope="col">Site</th><th scope="col">Releases found</th></tr></thead>
		<tbody>
			<tr><th scope="row">Sample Magazine</th><td>12</td></tr>
			<tr><th scope="row">Other Magazine</th><td>1,234</td></tr>
		</tbody>
	</Table>
</Sample>

<Sample {folder} name="TagEditor">
	<TagEditor id="sample-tag" />
</Sample>

<Sample {folder} name="TagList">
	<TagList query="" />
</Sample>

<Sample {folder} name="UserCard">
	<States of={data.users}>
		{#snippet show(user)}<UserCard {user} onchange={nothing} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="UserEditor">
	<UserEditor id="sample-user" />
</Sample>

<Sample {folder} name="Users">
	<Users />
</Sample>
