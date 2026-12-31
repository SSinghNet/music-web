<script lang="ts">
	import type { ListItem, Review } from '#lib/api/library.ts';
	import {
		Charts,
		EditReview,
		ListCard,
		ListCovers,
		ListEditor,
		ListHeader,
		ListItems,
		Listened,
		MyRelease,
		PlainText,
		RecentReviews,
		ReleaseActivity,
		ReleaseDetails,
		ReviewEntry,
		ReviewHeader,
		ReviewText,
		ToListen,
		siteCharts,
		userCharts,
		UserLink,
		UserLists,
		UserReviews
	} from '#lib/components/library/index.ts';
	import ChartEntries from '#lib/components/library/ChartEntries.svelte';
	import ListItemControls from '#lib/components/library/ListItemControls.svelte';
	import Place from '#lib/components/library/Place.svelte';
	import ReleaseLists from '#lib/components/library/ReleaseLists.svelte';
	import ReviewDates from '#lib/components/library/ReviewDates.svelte';
	import MarkdownEditor from '#lib/components/library/MarkdownEditor.svelte';
	import ReviewEditor from '#lib/components/library/ReviewEditor.svelte';
	import { Collection } from '#lib/components/ui/index.ts';
	import { nothing, pagerOf, succeed } from './fakes.ts';
	import { emptyId, failingId, markedId, savedId, waitingId } from './sample-answers.ts';
	import * as data from './sample-data.ts';
	import ReviewExcerpt from '#lib/components/library/ReviewExcerpt.svelte';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'library';
	const edited = data.reviews['Score 100, edited'];
</script>

<Sample {folder} name="ChartEntries">
	<State label="Normal">
		<ChartEntries source={userCharts('sample-user')} kind="CHART_KIND_ALBUM" year={2026} />
	</State>
	<State label="Empty">
		<ChartEntries source={userCharts(emptyId)} kind="CHART_KIND_ALBUM" year={2026} />
	</State>
	<State label="Loading">
		<ChartEntries source={userCharts(waitingId)} kind="CHART_KIND_ALBUM" year={2026} />
	</State>
	<State label="Error">
		<ChartEntries source={userCharts(failingId)} kind="CHART_KIND_ALBUM" year={2026} />
	</State>
</Sample>

<Sample {folder} name="Charts">
	<State label="Of a user">
		<Charts source={userCharts('sample-user')} choices={{ kind: 'album', year: '' }} />
	</State>
	<State label="Of everyone">
		<Charts source={siteCharts} choices={{ kind: 'album', year: '' }} />
	</State>
	<State label="Empty">
		<Charts source={userCharts(emptyId)} choices={{ kind: 'album', year: '' }} />
	</State>
	<State label="Loading">
		<Charts source={userCharts(waitingId)} choices={{ kind: 'album', year: '' }} />
	</State>
	<State label="Error">
		<Charts source={userCharts(failingId)} choices={{ kind: 'album', year: '' }} />
	</State>
</Sample>

<Sample {folder} name="EditReview">
	<State label="No review yet">
		<EditReview releaseId="sample-new" onchange={succeed} />
	</State>
	<State label="With a review">
		<EditReview releaseId="sample-release" review={edited} onchange={succeed} />
	</State>
</Sample>

<Sample {folder} name="ListCard">
	<States of={data.lists}>
		{#snippet show(list)}<ListCard {list} />{/snippet}
	</States>
	<State label="On its owner's page"><ListCard list={data.list} owned /></State>
</Sample>

<Sample {folder} name="ListCovers">
	<Collection items={[0, 1, 2, 3, 4]} key={String} label="Covers by number">
		{#snippet item(count)}<ListCovers covers={data.list.cover_urls.slice(0, count)} />{/snippet}
	</Collection>
</Sample>

<Sample {folder} name="ListEditor">
	<State label="New"><ListEditor onsave={nothing} /></State>
	<State label="Existing">
		<ListEditor list={data.list} onsave={nothing} ondelete={succeed} />
	</State>
</Sample>

<Sample {folder} name="Listened">
	<Listened />
</Sample>

<Sample {folder} name="ListHeader">
	<States of={data.lists}>
		{#snippet show(list)}<ListHeader {list} />{/snippet}
	</States>
	<State label="On your own list">
		<ListHeader list={data.list}>
			<ListEditor list={data.list} onsave={nothing} ondelete={succeed} />
		</ListHeader>
	</State>
</Sample>

<Sample {folder} name="ListItemControls">
	<State label="First">
		<ListItemControls
			id="sample-controls-first"
			title="Sample Album 1"
			position={1}
			last={3}
			onmove={nothing}
			onremove={nothing}
		/>
	</State>
	<State label="In the middle">
		<ListItemControls
			id="sample-controls-middle"
			title="Sample Album 2"
			position={2}
			last={3}
			onmove={nothing}
			onremove={nothing}
		/>
	</State>
</Sample>

<Sample {folder} name="ListItems">
	<State label="The owner's own list">
		<ListItems listId="sample-list" pager={pagerOf(data.listItems('sample-own'))} editable />
	</State>
	<State label="Another user's list">
		<ListItems
			listId="sample-list"
			pager={pagerOf(data.listItems('sample-other'))}
			editable={false}
		/>
	</State>
	<State label="Empty">
		<ListItems listId="sample-list" pager={pagerOf<ListItem>([])} editable />
	</State>
</Sample>

<Sample {folder} name="MarkdownEditor">
	<MarkdownEditor label="Text" name="markdown" value={data.markdown} />
</Sample>

<Sample {folder} name="MyRelease">
	<State label="Reviewed"><MyRelease releaseId="sample-release" onreviewchange={succeed} /></State>
	<State label="Reviewed and marked">
		<MyRelease releaseId={markedId} onreviewchange={succeed} />
	</State>
	<State label="On the list to listen to">
		<MyRelease releaseId={savedId} onreviewchange={succeed} />
	</State>
	<State label="Nothing yet"><MyRelease releaseId="sample-new" onreviewchange={succeed} /></State>
</Sample>

<Sample {folder} name="Place">
	<State label="Rank"><Place term="Rank" value={1} /></State>
	<State label="Large position"><Place term="Position" value={1200} /></State>
</Sample>

<Sample {folder} name="PlainText">
	<PlainText text={'First line.\nSecond line.\n\nA line after an empty one.'} />
</Sample>

<Sample {folder} name="RecentReviews">
	<State label="Normal"><RecentReviews pager={pagerOf(Object.values(data.reviews), 3)} /></State>
	<State label="Empty"><RecentReviews pager={pagerOf<Review>([])} /></State>
</Sample>

<Sample {folder} name="ReleaseLists">
	<ReleaseLists releaseId="sample-release" />
</Sample>

<Sample {folder} name="ReviewDates">
	<State label="Not edited"><ReviewDates review={data.review} /></State>
	<State label="Edited"><ReviewDates review={edited} /></State>
</Sample>

<Sample {folder} name="ReviewEditor">
	<State label="No review yet">
		<ReviewEditor releaseId="sample-release" onchange={succeed} />
	</State>
	<State label="With a review">
		<ReviewEditor releaseId="sample-release" review={edited} onchange={succeed} />
	</State>
</Sample>

<Sample {folder} name="ReleaseActivity">
	<State label="Reviewed">
		<ReleaseActivity release={data.release} review={data.review} />
	</State>
	<State label="Listened"><ReleaseActivity release={data.release} reviewed={false} /></State>
</Sample>

<Sample {folder} name="ReleaseDetails">
	<State label="Yours"><ReleaseDetails release={data.release} /></State>
	<State label="By someone else">
		<ReleaseDetails release={data.release} review={{ ...data.review, user: data.longUser }} />
	</State>
</Sample>

<Sample {folder} name="ReviewEntry">
	<Collection items={Object.values(data.reviews)} key={({ id }) => id} label="Review entries" rows>
		{#snippet item(review)}<ReviewEntry {review} />{/snippet}
	</Collection>
	<States of={data.reviews}>
		{#snippet show(review)}<ReviewEntry {review} full />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ReviewExcerpt">
	<States of={data.reviews}>
		{#snippet show(review)}<ReviewExcerpt {review} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ReviewHeader">
	<States of={data.releases}>
		{#snippet show(release)}<ReviewHeader {release} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="ReviewText">
	<ReviewText markdown={data.markdown} />
</Sample>

<Sample {folder} name="ToListen">
	<ToListen />
</Sample>

<Sample {folder} name="UserLink">
	<State label="Normal"><UserLink user={data.user} /></State>
	<State label="No display name"><UserLink user={{ ...data.user, display_name: '' }} /></State>
	<State label="Long text"><UserLink user={data.longUser} /></State>
</Sample>

<Sample {folder} name="UserLists">
	<State label="Normal"><UserLists userId="sample-user" /></State>
	<State label="Empty"><UserLists userId={emptyId} /></State>
	<State label="Loading"><UserLists userId={waitingId} /></State>
	<State label="Error"><UserLists userId={failingId} /></State>
</Sample>

<Sample {folder} name="UserReviews">
	<State label="Normal"><UserReviews userId="sample-user" /></State>
	<State label="Empty"><UserReviews userId={emptyId} /></State>
	<State label="Loading"><UserReviews userId={waitingId} /></State>
	<State label="Error"><UserReviews userId={failingId} /></State>
</Sample>
