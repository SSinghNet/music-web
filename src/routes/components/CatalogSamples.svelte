<script lang="ts">
	import type {
		ArtistSummary,
		RecordLabel,
		ReleaseSummary,
		ReleaseType,
		Tag
	} from '#lib/api/catalog.ts';
	import type { List } from '#lib/api/library.ts';
	import {
		ArtistCard,
		ArtistCollection,
		ArtistCredits,
		ArtistHeader,
		BlankRelease,
		BlankTracks,
		CardTags,
		FilteredReleases,
		ImageCredit,
		LinkList,
		NewMusicCard,
		NewMusicGroups,
		NewMusicMentions,
		RecordLabelCollection,
		RecordLabelHeader,
		RecordLabelItem,
		RecordLabelLink,
		ReleaseCard,
		ReleaseCover,
		ReleaseFilterForm,
		ReleaseHeader,
		ReleaseSortForm,
		ReleaseTracks,
		Scores,
		SearchResults,
		SourcedText,
		TagCollection,
		TagItem,
		TagLink,
		YearRange
	} from '#lib/components/catalog/index.ts';
	import ArtistPicture from '#lib/components/catalog/ArtistPicture.svelte';
	import CountedCollection from '#lib/components/catalog/CountedCollection.svelte';
	import CountedItem from '#lib/components/catalog/CountedItem.svelte';
	import CoverTint from '#lib/components/catalog/CoverTint.svelte';
	import { Collection, Heading } from '#lib/components/ui/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { MyRelease } from '#lib/components/library/index.ts';
	import { pagerOf, succeed } from './fakes.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'catalog';
	const years = new Resource(async () => ({ first: 1964, last: 2026 }));
	const sampleChoices = { types: [], sort: 'newest', from: '', to: '' };

	let yearFrom = $state('1980');
	let yearTo = $state('');
	const newMusicGroups = ['Albums', 'EPs'].map((name) => ({
		name,
		pager: new Pager(async () => ({
			items: Object.values(data.newMusic),
			next: '',
			total: Object.values(data.newMusic).length
		}))
	}));
	const cardTags = ['hip hop', 'electronic', 'indie rock', 'ambient', 'pop'].map((name) => ({
		id: name,
		name
	}));
	const coverTypes: ReleaseType[] = [
		'RELEASE_TYPE_ALBUM',
		'RELEASE_TYPE_EP',
		'RELEASE_TYPE_SINGLE',
		'RELEASE_TYPE_TRACK',
		'RELEASE_TYPE_BROADCAST',
		'RELEASE_TYPE_OTHER'
	];
</script>

<Sample {folder} name="ArtistCard">
	<States of={data.artists}>
		{#snippet show(artist)}<ArtistCard {artist} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ArtistCollection">
	<ArtistCollection
		pager={pagerOf(
			Array.from({ length: 6 }, (_, index) => ({
				...data.artist,
				id: `sample-artist-${index}`,
				image_url: index % 3 === 2 ? '' : data.artist.image_url
			}))
		)}
	/>
</Sample>

<Sample {folder} name="ArtistCredits">
	<State label="One"><p><ArtistCredits credits={data.oneArtist} /></p></State>
	<State label="Many"><p><ArtistCredits credits={data.manyArtists} /></p></State>
</Sample>

<Sample {folder} name="ArtistHeader">
	<State label="Normal"><ArtistHeader artist={data.fullArtist} /></State>
	<State label="No photo"><ArtistHeader artist={data.bareArtist} /></State>
	<State label="Long text, tall photo">
		<ArtistHeader
			artist={{
				...data.fullArtist,
				...data.artists['Long text'],
				image_url: data.artists['Note, tall image'].image_url
			}}
		/>
	</State>
</Sample>

<Sample {folder} name="ArtistPicture">
	<div class="tinted"><ArtistPicture src="" /></div>
</Sample>

<Sample {folder} name="BlankRelease"><BlankRelease /></Sample>

<Sample {folder} name="BlankTracks"><BlankTracks /></Sample>

<Sample {folder} name="CardTags">
	<State label="Few"><CardTags tags={cardTags.slice(0, 2)} /></State>
	<State label="Many"><CardTags tags={cardTags} /></State>
</Sample>

<Sample {folder} name="CountedCollection">
	<CountedCollection pager={pagerOf(data.labels.slice(0, 4))} label="Counted">
		{#snippet item(label)}<RecordLabelItem {label} />{/snippet}
	</CountedCollection>
</Sample>

<Sample {folder} name="CountedItem">
	<State label="One release"><CountedItem count={1}>Sample</CountedItem></State>
	<State label="Many releases"><CountedItem count={12345}>Sample</CountedItem></State>
</Sample>

<Sample {folder} name="CoverTint">
	<div class="tinted"><CoverTint src={data.squareImage} /></div>
</Sample>

<Sample {folder} name="FilteredReleases">
	<FilteredReleases
		choices={{ types: ['album'], sort: 'newest', from: '', to: '' }}
		pager={new Pager(async () => ({ items: data.manyReleases.slice(0, 6), next: '', total: 6 }))}
		{years}
	>
		{#snippet heading()}<Heading level={3}>Releases</Heading>{/snippet}
	</FilteredReleases>
</Sample>

<Sample {folder} name="ImageCredit">
	<State label="Normal"><ImageCredit credit={data.imageCredit} /></State>
	<State label="Unknown author">
		<ImageCredit credit={{ ...data.imageCredit, author: '' }} />
	</State>
</Sample>

<Sample {folder} name="LinkList">
	<State label="All"><LinkList links={data.links} /></State>
	<State label="Shortened"><LinkList links={data.links} most={2} /></State>
</Sample>

<Sample {folder} name="NewMusicCard">
	<States of={data.newMusic}>
		{#snippet show(item)}<NewMusicCard {item} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="NewMusicGroups">
	<State label="Normal"><NewMusicGroups groups={newMusicGroups} /></State>
	<State label="Empty"><NewMusicGroups groups={[]} /></State>
</Sample>

<Sample {folder} name="NewMusicMentions">
	<NewMusicMentions mentions={data.newMusicMentions} />
</Sample>

<Sample {folder} name="ReleaseCard">
	<States of={data.releases}>
		{#snippet show(release)}<ReleaseCard {release} />{/snippet}
	</States>
	<State label="Many items">
		<Collection items={data.manyReleases} key={(release) => release.id} label="Many releases">
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
		</Collection>
	</State>
</Sample>

<Sample {folder} name="ReleaseCover">
	<Collection items={coverTypes} key={(type) => type} label="Covers by type">
		{#snippet item(type)}<ReleaseCover src={data.squareImage} {type} />{/snippet}
	</Collection>
	<State label="With a ribbon">
		<Collection items={coverTypes} key={(type) => type} label="Covers with a ribbon">
			{#snippet item(type)}
				<ReleaseCover src={data.squareImage} {type} ribbon="Best New Reissue" />
			{/snippet}
		</Collection>
	</State>
	<State label="Without a cover">
		<Collection items={coverTypes} key={(type) => type} label="Empty covers by type">
			{#snippet item(type)}<ReleaseCover src="" {type} />{/snippet}
		</Collection>
	</State>
</Sample>

<Sample {folder} name="ReleaseFilterForm">
	<State label="Nothing chosen">
		<ReleaseFilterForm choices={{ types: [], sort: 'newest', from: '', to: '' }} />
	</State>
	<State label="With years and choices">
		<ReleaseFilterForm
			{years}
			choices={{ types: ['album', 'ep'], sort: 'score', from: '1999', to: '2026' }}
		/>
	</State>
</Sample>

<Sample {folder} name="ReleaseHeader">
	<State label="Full">
		<ReleaseHeader
			release={{
				...data.fullRelease,
				edition_note: 'Deluxe edition',
				duration: '4210s',
				stats: {
					review_count: 12,
					average_score: 84.5,
					listen_count: '0',
					listener_count: '0',
					musicbrainz_votes: 0
				}
			}}
		>
			{#snippet activity()}
				<MyRelease releaseId="sample-release" onreviewchange={succeed} />
			{/snippet}
		</ReleaseHeader>
	</State>
	<State label="Still loading"><ReleaseHeader release={data.bareRelease} partial /></State>
	<State label="Missing image, nothing known">
		<ReleaseHeader release={{ ...data.bareRelease, cover_url: '', small_cover_url: '' }} />
	</State>
	<State label="Long text">
		<ReleaseHeader
			release={{
				...data.fullRelease,
				title: `${data.longText} ${data.longWord}`,
				disambiguation: data.longText
			}}
		/>
	</State>
</Sample>

<Sample {folder} name="ReleaseSortForm">
	<ReleaseSortForm choices={sampleChoices} />
</Sample>

<Sample {folder} name="ReleaseTracks">
	<State label="Discs with names, one without tracks">
		<ReleaseTracks media={[data.medium, data.vinyl, data.emptyMedium]} />
	</State>
	<State label="By the artist of the release">
		<ReleaseTracks media={[data.medium]} releaseCredits={data.oneArtist} />
	</State>
</Sample>

<Sample {folder} name="RecordLabelCollection">
	<RecordLabelCollection pager={pagerOf(data.labels)} />
</Sample>

<Sample {folder} name="RecordLabelHeader">
	<State label="With details"><RecordLabelHeader label={data.describedLabel} /></State>
	<State label="Without details"><RecordLabelHeader label={data.labels[2]} /></State>
	<State label="Long text"><RecordLabelHeader label={data.longLabel} /></State>
</Sample>

<Sample {folder} name="RecordLabelItem">
	<State label="Normal"><RecordLabelItem label={data.labels[1]} /></State>
	<State label="Long text, no releases"><RecordLabelItem label={data.longLabel} /></State>
</Sample>

<Sample {folder} name="RecordLabelLink"><RecordLabelLink label={data.labels[1]} /></Sample>

<Sample {folder} name="Scores">
	<State label="Yours and the average"><Scores yours={91} average={72.5} /></State>
	<State label="Someone else's"><Scores yours={40} theirs={100} average={70} /></State>
	<State label="Only the average"><Scores average={0} /></State>
	<State label="Without a background"><Scores average={72.5} plain /></State>
</Sample>

<Sample {folder} name="SearchResults">
	<State label="Something found">
		<SearchResults
			results={{
				releases: pagerOf(data.manyReleases.slice(0, 3)),
				artists: pagerOf([data.artist]),
				labels: pagerOf(data.labels.slice(0, 4)),
				tags: pagerOf(data.tags.slice(0, 4)),
				lists: pagerOf([data.list])
			}}
		/>
	</State>
	<State label="Nothing found">
		<SearchResults
			results={{
				releases: pagerOf<ReleaseSummary>([]),
				artists: pagerOf<ArtistSummary>([]),
				labels: pagerOf<RecordLabel>([]),
				tags: pagerOf<Tag>([]),
				lists: pagerOf<List>([])
			}}
		/>
	</State>
</Sample>

<Sample {folder} name="SourcedText">
	<State label="With a source"><SourcedText content={data.description} /></State>
	<State label="Without a source">
		<SourcedText content={{ text: 'Only text.', source_url: '', license: '' }} />
	</State>
</Sample>

<Sample {folder} name="TagCollection"><TagCollection pager={pagerOf(data.tags)} /></Sample>

<Sample {folder} name="TagItem">
	<State label="Normal"><TagItem tag={data.tag} /></State>
	<State label="Long text, no releases"><TagItem tag={data.longTag} /></State>
	<State label="Many items">
		<Collection items={data.tags} key={(tag) => tag.id} label="Many tags">
			{#snippet item(tag)}<TagItem {tag} />{/snippet}
		</Collection>
	</State>
</Sample>

<Sample {folder} name="TagLink">
	<TagLink tag={data.tag} />
</Sample>

<Sample {folder} name="YearRange">
	<YearRange
		years={{ first: 1964, last: 2026 }}
		bind:from={yearFrom}
		bind:to={yearTo}
		onchange={() => {}}
	/>
</Sample>

<style>
	.tinted {
		position: relative;
		isolation: isolate;
		inline-size: var(--review-cover-size);
		aspect-ratio: 1;
		overflow: hidden;
	}
</style>
