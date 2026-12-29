<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		ActionButton,
		ActionError,
		ActionForm,
		ChangeError,
		Filtered,
		FilterForm,
		FilterToggle,
		Loaded,
		PagedCollection,
		PagerNav,
		PageTitle,
		SearchPicker,
		SignedIn,
		TitleBar
	} from '#lib/components/shared/index.ts';
	import {
		Button,
		Heading,
		Message,
		Stack,
		TextArea,
		TextField,
		Waiting
	} from '#lib/components/ui/index.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import type { ReleaseSummary, Tag } from '#lib/api/catalog.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import {
		fail,
		failWith,
		invalid,
		pagerOf,
		pagerThatFailsAfter,
		resourceOf,
		succeed,
		unavailable,
		wait
	} from './fakes.ts';
	import { pressed } from './pressed.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';

	const folder = 'shared';
	const waiting = 'Looking it up. This can take 30 seconds.';

	let filtering = $state(false);
	let found = $state.raw<Tag>();
	let chosen = $state.raw<Tag | undefined>(data.tag);
	let failed = $state.raw<Tag>();

	const search = async (query: string) => {
		const items = data.tags.filter(({ name }) => name.includes(query.toLowerCase()));
		return { items, next: '', total: items.length };
	};
	const describe = (tag: Tag) => tag.name;
	const fields = { name: 'Name', description: 'Description' };
	const forms = [
		{ label: 'Normal', action: succeed, press: false },
		{ label: 'Busy', action: wait, press: true },
		{ label: 'Done', action: succeed, press: true },
		{ label: 'Error', action: fail, press: true },
		{ label: 'Field errors', action: failWith(invalid), press: true }
	];
	const pagers = [
		{ label: 'All items', pager: pagerOf(data.manyReleases.slice(0, 3)) },
		{ label: 'More pages', pager: pagerOf(data.manyReleases, 6) },
		{ label: 'Empty', pager: pagerOf<ReleaseSummary>([]) },
		{ label: 'Loading', pager: new Pager<ReleaseSummary>(wait) },
		{ label: 'Error', pager: new Pager<ReleaseSummary>(fail) },
		{ label: 'Error after some items', pager: pagerThatFailsAfter(data.manyReleases.slice(0, 2)) }
	];
	const resources = [
		{ label: 'Loaded', resource: resourceOf('The value.') },
		{ label: 'Loading', resource: new Resource<string>(wait) },
		{ label: 'Error', resource: new Resource<string>(fail) }
	];
</script>

<Sample {folder} name="ActionButton">
	<State label="Normal"><ActionButton action={succeed}>Do it</ActionButton></State>
	<State label="Asks first">
		<ActionButton action={succeed} question="Do it? This cannot be undone.">Delete it</ActionButton>
	</State>
	<State label="Disabled"><ActionButton action={succeed} disabled>Do it</ActionButton></State>
	<div {@attach pressed}>
		<State label="Busy"><ActionButton action={wait}>Do it</ActionButton></State>
	</div>
	<div {@attach pressed}>
		<State label="Error"><ActionButton action={fail}>Do it</ActionButton></State>
	</div>
</Sample>

<Sample {folder} name="ActionError">
	<State label="One message"><ActionError error={unavailable} /></State>
	<State label="Field errors"><ActionError error={invalid} {fields} /></State>
</Sample>

<Sample {folder} name="ActionForm">
	{#each forms as { label, action, press } (label)}
		<div {@attach press && pressed}>
			<State {label}>
				<ActionForm
					label="{label} form"
					submitLabel="Save"
					{action}
					doneMessage="It is saved."
					{fields}
					{waiting}
				>
					<TextField label="Name" name="name" value="Sample" />
					<TextArea label="Description" name="description" value="Some text" />
				</ActionForm>
			</State>
		</div>
	{/each}
	<State label="Asks first">
		<ActionForm
			label="Form that asks"
			submitLabel="Delete it"
			action={succeed}
			question="Delete it? This cannot be undone."
			doneMessage="It is deleted."
		>
			<p>Something to delete.</p>
		</ActionForm>
	</State>
</Sample>

<Sample {folder} name="ChangeError"><ChangeError error={unavailable} /></Sample>

<Sample {folder} name="Filtered">
	<FilterToggle chosen={2} bind:open={filtering} />
	<Filtered bind:open={filtering} found={12}>
		{#snippet filters()}
			<FilterForm label="Sample sidebar">
				<TextField label="Name" name="name" value="" />
			</FilterForm>
		{/snippet}
		<p>Results</p>
	</Filtered>
</Sample>

<Sample {folder} name="FilterToggle">
	<State label="Shown on small screens"><FilterToggle chosen={2} bind:open={filtering} /></State>
</Sample>

<Sample {folder} name="FilterForm">
	<FilterForm label="Sample filter" clearable>
		<TextField label="Name" name="name" value="" />
		<TextField label="Year" name="year" value="2026" />
	</FilterForm>
</Sample>

<Sample {folder} name="Loaded">
	{#each resources as { label, resource } (label)}
		<State {label}>
			<Loaded {resource}>
				{#snippet children(value)}<p>{value}</p>{/snippet}
			</Loaded>
		</State>
	{/each}
</Sample>

<Sample {folder} name="PagedCollection">
	{#each pagers as { label, pager } (label)}
		<State {label}>
			<PagedCollection {pager} {label}>
				{#snippet item(release)}<ReleaseCard {release} />{/snippet}
			</PagedCollection>
		</State>
	{/each}
	<State label="Without a count">
		<PagedCollection pager={pagerOf(data.manyReleases, 3)} label="Without a count" counted={false}>
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
		</PagedCollection>
	</State>
	<State label="Without its range">
		<PagedCollection pager={pagerOf(data.manyReleases, 3)} label="Without its range" range={false}>
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
		</PagedCollection>
	</State>
	<State label="Empty, with its own text">
		<PagedCollection pager={pagerOf<ReleaseSummary>([])} label="Empty, with its own text">
			{#snippet item(release)}<ReleaseCard {release} />{/snippet}
			{#snippet empty()}
				<Message>
					There is nothing here yet. Start with <a href={resolve('/releases')}>a release</a>.
				</Message>
			{/snippet}
		</PagedCollection>
	</State>
</Sample>

<Sample {folder} name="PagerNav">
	<State label="First page">
		<PagerNav pager={pagerOf(data.manyReleases, 3)} label="Sample releases" />
	</State>
	<State label="Without a count">
		<PagerNav pager={pagerOf(data.manyReleases, 3)} label="Sample activity" counted={false} />
	</State>
	<State label="Error">
		<PagerNav pager={new Pager<ReleaseSummary>(fail)} label="Sample errors" />
	</State>
</Sample>

<Sample {folder} name="PageTitle">
	<PageTitle title="A page title" />
</Sample>

<Sample {folder} name="SearchPicker">
	<State label="Type sample to find some, or anything else to find none">
		<SearchPicker
			label="Find a tag"
			{search}
			{describe}
			unavailable={({ id }) => id === 'sample-tag-1'}
			bind:chosen={found}
		/>
	</State>
	<State label="Type to wait forever">
		<SearchPicker label="Find a tag slowly" search={wait} {describe} bind:chosen />
	</State>
	<State label="Type to get an error">
		<SearchPicker label="Find a tag and fail" search={fail} {describe} bind:chosen={failed} />
	</State>
</Sample>

<Sample {folder} name="SignedIn">
	<State label="For you now">
		<SignedIn>
			{#snippet children()}<p>You are signed in.</p>{/snippet}
		</SignedIn>
	</State>
	<State label="Loading"><Waiting /></State>
	<State label="Error">
		<Stack>
			<Message kind="error">{unavailable.message}</Message>
			<div><Button>Try again</Button></div>
		</Stack>
	</State>
</Sample>

<Sample {folder} name="TitleBar">
	<TitleBar>
		{#snippet aside()}<Button>Action</Button>{/snippet}
		<Heading level={3}>Title</Heading>
	</TitleBar>
</Sample>
