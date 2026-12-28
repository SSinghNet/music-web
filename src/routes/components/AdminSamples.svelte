<script lang="ts">
	import { resolve } from '$app/paths';
	import type { MetadataCandidate, MetadataEdition } from '#lib/api/admin.ts';
	import AddRelease from '#lib/components/admin/AddRelease.svelte';
	import CandidateCard from '#lib/components/admin/CandidateCard.svelte';
	import DateFields from '#lib/components/admin/DateFields.svelte';
	import { describeDifference, fieldLabel } from '#lib/components/admin/difference.ts';
	import { AddReleaseForm, AdminOnly } from '#lib/components/admin/index.ts';
	import { AdminReleaseLink, pendingChoices, RemoveReview } from '#lib/components/admin/index.ts';
	import { Latest } from '#lib/components/admin/latest.svelte.ts';
	import LookedUp from '#lib/components/admin/LookedUp.svelte';
	import MetadataSearch from '#lib/components/admin/MetadataSearch.svelte';
	import { formatMoment } from '#lib/components/admin/moment.ts';
	import NewUserForm from '#lib/components/admin/NewUserForm.svelte';
	import PendingCard from '#lib/components/admin/PendingCard.svelte';
	import PendingFilterForm from '#lib/components/admin/PendingFilterForm.svelte';
	import { emptyReference } from '#lib/components/admin/reference.ts';
	import ReferenceFields from '#lib/components/admin/ReferenceFields.svelte';
	import ReleaseArtistsForm from '#lib/components/admin/ReleaseArtistsForm.svelte';
	import ReleaseDescriptionForm from '#lib/components/admin/ReleaseDescriptionForm.svelte';
	import ReleaseDetailsForm from '#lib/components/admin/ReleaseDetailsForm.svelte';
	import ReleaseLinksForm from '#lib/components/admin/ReleaseLinksForm.svelte';
	import ReleaseTags from '#lib/components/admin/ReleaseTags.svelte';
	import RematchForm from '#lib/components/admin/RematchForm.svelte';
	import ResolveForm from '#lib/components/admin/ResolveForm.svelte';
	import RetryEscalated from '#lib/components/admin/RetryEscalated.svelte';
	import ScrapeJobCard from '#lib/components/admin/ScrapeJobCard.svelte';
	import UserCard from '#lib/components/admin/UserCard.svelte';
	import { PlainText } from '#lib/components/library/index.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import {
		Badge,
		Button,
		Cluster,
		Collection,
		ExternalLink,
		Fact,
		FactList,
		Heading,
		Image,
		Message,
		Stack
	} from '#lib/components/ui/index.ts';
	import { formatDate, formatNumber } from '#lib/format.ts';
	import { fail, latestOf, nothing, succeed, wait } from './fakes.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'admin';
	const reference = data.candidate.musicbrainz ?? emptyReference();
	const noChoices = pendingChoices(new URLSearchParams());
	const someChoices = pendingChoices(
		new URLSearchParams('kind=cover&status=escalated&source=sample-magazine&from=2026-01-31')
	);
	const sources = data.ingestStatus.sources.map(({ source }) => source);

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

<Sample {folder} name="AdminOnly">
	<State label="For you now"><AdminOnly><p>You are signed in as the admin.</p></AdminOnly></State>
	<State label="Signed in, not the admin">
		<Message>This page is only for the admin.</Message>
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

<Sample
	{folder}
	name="EditionPicker"
	partsOnly="Loads its own data. Below is its table in a LookedUp."
>
	<LookedUp latest={latestOf<MetadataEdition[]>(data.editions)}>
		{#snippet children(found)}
			<table>
				<caption>Editions</caption>
				<thead>
					<tr>
						<th scope="col">Title</th>
						<th scope="col">Date</th>
						<th scope="col">Country</th>
						<th scope="col">Format</th>
						<th scope="col">Tracks</th>
						<th scope="col">Status</th>
						<th scope="col">Choice</th>
					</tr>
				</thead>
				<tbody>
					{#each found as edition (edition.id)}
						<tr>
							<td>
								{edition.title}{edition.disambiguation ? ` (${edition.disambiguation})` : ''}
							</td>
							<td>{formatDate(edition.date)}</td>
							<td>{edition.country}</td>
							<td>{edition.format}</td>
							<td>{edition.track_count}</td>
							<td>{edition.status}</td>
							<td><Button aria-label="Choose edition {edition.format}">Choose</Button></td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/snippet}
	</LookedUp>
</Sample>

<Sample {folder} name="IngestStatus" partsOnly="Loads its own data. Below are its facts.">
	<Heading level={3}>Pending items</Heading>
	<FactList>
		<Fact term="Retrying">
			<a href={resolve('/admin/pending')}>{formatNumber(data.ingestStatus.retrying_count)}</a>
		</Fact>
		<Fact term="Escalated">
			<a href={resolve('/admin/pending')}>{formatNumber(data.ingestStatus.escalated_count)}</a>
		</Fact>
	</FactList>
	<Heading level={3}>Kafka messages waiting</Heading>
	<FactList>
		{#each data.ingestStatus.lag as { topic, messages } (topic)}
			<Fact term={topic}>{formatNumber(messages)}</Fact>
		{/each}
	</FactList>
	<Message kind="error">Kafka could not be asked. Refresh to try again.</Message>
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

<Sample
	{folder}
	name="MetadataDiff"
	partsOnly="Loads its own data. Below is its table. Its other parts are Button, ActionForm and CheckboxGroup."
>
	<table>
		<thead>
			<tr>
				<th scope="col">Field</th>
				<th scope="col">Here</th>
				<th scope="col">MusicBrainz</th>
			</tr>
		</thead>
		<tbody>
			{#each data.differences as { field, stored, current } (field)}
				{const texts = $derived(describeDifference(field, stored, current))}
				<tr>
					<th scope="row">{fieldLabel(field)}</th>
					<td><PlainText text={texts.stored} /></td>
					<td><PlainText text={texts.current} /></td>
				</tr>
			{/each}
		</tbody>
	</table>
</Sample>

<Sample
	{folder}
	name="MetadataResults"
	partsOnly="Loads its own data. Below are its cards and its list of artists."
>
	<Collection
		items={Object.values(data.candidates)}
		key={(candidate) => candidate.title + candidate.confidence}
		label="MusicBrainz releases"
	>
		{#snippet item(candidate)}
			<CandidateCard {candidate}>{@render choose(candidate)}</CandidateCard>
		{/snippet}
	</Collection>
	<ul>
		{#each data.foundArtists as artist (artist.musicbrainz_id)}
			<li>
				<ExternalLink href="https://musicbrainz.org/artist/{artist.musicbrainz_id}">
					{artist.name}
				</ExternalLink>
				{artist.disambiguation}
			</li>
		{/each}
	</ul>
</Sample>

<Sample {folder} name="MetadataSearch">
	<State label="Search to see an error">
		<MetadataSearch suggestion="Sample Album" actions={choose} />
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

<Sample
	{folder}
	name="PendingEditor"
	partsOnly="Loads its own data. Below are its facts and earlier tries. Its other parts are ActionButton and ResolveForm."
>
	<FactList>
		<Fact term="Kind">Unmatched release</Fact>
		<Fact term="Status">Retrying</Fact>
		<Fact term="Next try">{formatMoment(data.pendingItem.next_retry_at)}</Fact>
		<Fact term="Link">
			<ExternalLink href={data.pendingItem.link}>{data.pendingItem.link}</ExternalLink>
		</Fact>
	</FactList>
	<ul>
		{#each data.attempts as attempt (attempt.attempted_at)}
			<li>{formatMoment(attempt.attempted_at)}: {attempt.error}</li>
		{/each}
	</ul>
</Sample>

<Sample {folder} name="PendingFilterForm">
	<State label="Nothing chosen">
		<PendingFilterForm choices={noChoices} {sources} />
	</State>
	<State label="With choices">
		<PendingFilterForm choices={someChoices} {sources} />
	</State>
</Sample>

<Sample
	{folder}
	name="PendingQueue"
	partsOnly="Loads its own data. Its parts are PendingFilterForm, RetryEscalated and PendingCard."
/>

<Sample {folder} name="ReferenceFields">
	<State label="Filled in"><ReferenceFields bind:reference={filled} /></State>
	<State label="Empty"><ReferenceFields bind:reference={empty} /></State>
</Sample>

<Sample {folder} name="ReleaseArtistsForm">
	<ReleaseArtistsForm release={data.fullRelease} onsaved={nothing} />
</Sample>

<Sample
	{folder}
	name="ReleaseCovers"
	partsOnly="Loads its own data. Below are its covers. Its other parts are ActionForm, FileField, TextField and Checkbox."
>
	<Collection items={data.covers} key={(cover) => cover.id} label="Covers">
		{#snippet item(cover)}
			<Stack as="article">
				<Image src={cover.url} alt="Sample cover" size="cover" />
				<div>
					{#if cover.shown}<div><Badge>Shown</Badge></div>{/if}
					<div>Added by an admin</div>
					<div>{formatMoment(cover.created_at)}</div>
				</div>
				<Cluster>
					{#if !cover.shown}
						<ActionButton label="Show the cover {cover.id}" action={succeed}>Show</ActionButton>
					{/if}
					<ActionButton
						label="Remove the cover {cover.id}"
						question="Remove this cover? This cannot be undone."
						action={succeed}
					>
						Remove
					</ActionButton>
				</Cluster>
			</Stack>
		{/snippet}
	</Collection>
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

<Sample
	{folder}
	name="ReleaseEditor"
	partsOnly="Loads its own data. Its parts are the forms on this page whose names start with Release, MetadataDiff and RematchForm."
/>

<Sample {folder} name="ReleaseLinksForm">
	<State label="Links"><ReleaseLinksForm release={data.fullRelease} onsaved={nothing} /></State>
	<State label="No links"><ReleaseLinksForm release={data.bareRelease} onsaved={nothing} /></State>
</Sample>

<Sample {folder} name="ReleaseTags">
	<State label="Tags"><ReleaseTags release={data.fullRelease} onchange={succeed} /></State>
	<State label="No tags"><ReleaseTags release={data.bareRelease} onchange={succeed} /></State>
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
	<State label="Only asks for a score. Other items load candidates">
		<ResolveForm item={data.pendingReview} onresolved={nothing} />
	</State>
</Sample>

<Sample {folder} name="RetryEscalated">
	<RetryEscalated {sources} onretried={succeed} />
</Sample>

<Sample {folder} name="ScrapeJobCard">
	<States of={data.scrapeJobs}>
		{#snippet show(job)}<ScrapeJobCard {job} />{/snippet}
	</States>
</Sample>

<Sample
	{folder}
	name="ScrapeJobs"
	partsOnly="Loads its own data. Its parts are PagedCollection and ScrapeJobCard."
/>

<Sample
	{folder}
	name="TagEditor"
	partsOnly="Loads its own data. Its parts are TagItem, ActionForm, SearchPicker and ActionButton."
/>

<Sample
	{folder}
	name="TagList"
	partsOnly="Loads its own data. Its parts are PagedCollection and links."
/>

<Sample {folder} name="UserCard">
	<States of={data.users}>
		{#snippet show(user)}<UserCard {user} onchange={nothing} />{/snippet}
	</States>
</Sample>

<Sample
	{folder}
	name="Users"
	partsOnly="Loads its own data. Its parts are NewUserForm, PagedCollection and UserCard."
/>
