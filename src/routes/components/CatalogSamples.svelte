<script lang="ts">
	import type { ReleaseType } from '#lib/api/catalog.ts';
	import {
		ArtistCard,
		ArtistCredits,
		CardTags,
		ImageCredit,
		LinkList,
		NewMusicCard,
		NewMusicGroups,
		NewMusicMentions,
		ReleaseCard,
		ReleaseCover,
		ReleaseFilterForm,
		ReleaseHeader,
		Scores,
		SourcedText,
		TagItem,
		TagLink,
		TrackList
	} from '#lib/components/catalog/index.ts';
	import { Collection } from '#lib/components/ui/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'catalog';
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

<Sample {folder} name="ArtistCredits">
	<State label="One"><p><ArtistCredits credits={data.oneArtist} /></p></State>
	<State label="Many"><p><ArtistCredits credits={data.manyArtists} /></p></State>
</Sample>

<Sample {folder} name="CardTags">
	<State label="Few"><CardTags tags={cardTags.slice(0, 2)} /></State>
	<State label="Many"><CardTags tags={cardTags} /></State>
</Sample>

<Sample {folder} name="ImageCredit">
	<State label="Normal"><ImageCredit credit={data.imageCredit} /></State>
	<State label="Unknown author">
		<ImageCredit credit={{ ...data.imageCredit, author: '' }} />
	</State>
</Sample>

<Sample {folder} name="LinkList">
	<LinkList links={data.links} />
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
			years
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
					listen_count: '239264',
					listener_count: '4646',
					musicbrainz_rating: 4.2,
					musicbrainz_votes: 8
				}
			}}
		/>
	</State>
	<State label="Missing image, nothing known">
		<ReleaseHeader release={{ ...data.bareRelease, cover_url: '' }} />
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

<Sample {folder} name="Scores">
	<State label="Yours and the average"><Scores yours={91} average={72.5} /></State>
	<State label="Someone else's"><Scores yours={40} theirs={100} average={70} /></State>
	<State label="Only the average"><Scores average={0} /></State>
</Sample>

<Sample {folder} name="SourcedText">
	<State label="With a source"><SourcedText content={data.description} /></State>
	<State label="Without a source">
		<SourcedText content={{ text: 'Only text.', source_url: '', license: '' }} />
	</State>
</Sample>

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

<Sample {folder} name="TrackList">
	<State label="With a name"><TrackList medium={data.medium} named /></State>
	<State label="Vinyl numbers, no name"><TrackList medium={data.vinyl} named={false} /></State>
	<State label="By the artist of the release">
		<TrackList medium={data.medium} named={false} releaseCredits={data.oneArtist} />
	</State>
	<State label="No tracks"><TrackList medium={data.emptyMedium} named /></State>
</Sample>
