<script lang="ts">
	import type { ListItem } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import {
		ListCard,
		ListEditor,
		ListItems,
		PlainText,
		ReviewCard,
		ReviewText,
		UserLink
	} from '#lib/components/library/index.ts';
	import ListItemControls from '#lib/components/library/ListItemControls.svelte';
	import ReviewDates from '#lib/components/library/ReviewDates.svelte';
	import ReviewEditor from '#lib/components/library/ReviewEditor.svelte';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Collection } from '#lib/components/ui/index.ts';
	import { nothing, pagerOf, succeed } from './fakes.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'library';
	const edited = data.reviews['Score 100, edited'];
</script>

<Sample
	{folder}
	name="ChartEntries"
	partsOnly="Loads its own data. Below is its card in a PagedCollection."
>
	<PagedCollection pager={pagerOf(data.manyReleases.slice(0, 4), 2)} label="Chart">
		{#snippet item(release)}
			<ReleaseCard {release}>
				<div>Rank: 1</div>
				<div>Score in this chart: 84</div>
			</ReleaseCard>
		{/snippet}
	</PagedCollection>
</Sample>

<Sample {folder} name="ListCard">
	<States of={data.lists}>
		{#snippet show(list)}<ListCard {list} />{/snippet}
	</States>
	<State label="On its owner's page"><ListCard list={data.list} owned /></State>
</Sample>

<Sample {folder} name="ListEditor">
	<ListEditor list={data.list} onupdate={nothing} ondelete={succeed} />
</Sample>

<Sample
	{folder}
	name="Listened"
	partsOnly="Loads its own data. Below is its card in a PagedCollection."
>
	<PagedCollection pager={pagerOf(data.manyReleases.slice(4, 6))} label="Listened releases">
		{#snippet item(release)}
			<ReleaseCard {release}>
				<div>Marked December 1, 2026</div>
				<div>
					<ActionButton label="Unmark {release.title} as listened" action={succeed}>
						Unmark
					</ActionButton>
				</div>
			</ReleaseCard>
		{/snippet}
	</PagedCollection>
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

<Sample
	{folder}
	name="MyRelease"
	partsOnly="Loads its own data. Its parts are ActionButton, ReviewEditor and ReleaseLists."
/>

<Sample {folder} name="PlainText">
	<PlainText text={'First line.\nSecond line.\n\nA line after an empty one.'} />
</Sample>

<Sample
	{folder}
	name="ReleaseLists"
	partsOnly="Loads its own data. Its parts are Collection, ActionButton, ActionForm, Combobox and TextField."
/>

<Sample {folder} name="ReviewCard">
	<States of={data.reviews}>
		{#snippet show(review)}<ReviewCard {review} />{/snippet}
	</States>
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

<Sample {folder} name="ReviewText">
	<ReviewText markdown={data.markdown} />
</Sample>

<Sample
	{folder}
	name="UserCharts"
	partsOnly="Loads its own data. Its parts are NavLinks, FilterForm, Select and ChartEntries."
/>

<Sample {folder} name="UserLink">
	<State label="Normal"><UserLink user={data.user} /></State>
	<State label="No display name"><UserLink user={{ ...data.user, display_name: '' }} /></State>
	<State label="Long text"><UserLink user={data.longUser} /></State>
</Sample>

<Sample
	{folder}
	name="UserLists"
	partsOnly="Loads its own data. Its parts are ActionForm, PagedCollection and ListCard. Below are its cards."
>
	<Collection items={Object.values(data.lists)} key={(list) => list.id} label="Lists">
		{#snippet item(list)}<ListCard {list} owned />{/snippet}
	</Collection>
</Sample>

<Sample
	{folder}
	name="UserReviews"
	partsOnly="Loads its own data. Below is its card in a PagedCollection."
>
	<PagedCollection pager={pagerOf(Object.values(data.reviews))} label="Reviews">
		{#snippet item(review)}
			{#if review.release}
				<ReleaseCard release={review.release}>
					<div>Score in this review: {review.score}</div>
					<ReviewDates {review} />
					<ReviewText markdown={review.text_markdown} />
				</ReleaseCard>
			{/if}
		{/snippet}
	</PagedCollection>
</Sample>
