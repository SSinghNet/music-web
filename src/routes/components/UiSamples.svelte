<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import {
		Avatar,
		Badge,
		BlankButtons,
		BlankChoices,
		BlankHeader,
		BlankItem,
		BlankItems,
		BlankTabs,
		BlankText,
		Breadcrumbs,
		Button,
		Checkbox,
		CheckboxGroup,
		Cluster,
		Collection,
		Columns,
		Combobox,
		ConfirmDialog,
		Dialog,
		Disclosure,
		ExternalLink,
		Fact,
		FactList,
		Figures,
		FileField,
		Heading,
		IconButton,
		Image,
		Menu,
		MenuItem,
		MenuSeparator,
		Message,
		NavLinks,
		Pagination,
		Pending,
		RangeSlider,
		ReadingPage,
		Section,
		Select,
		Sheet,
		Stack,
		TextArea,
		TextField,
		Waiting
	} from '#lib/components/ui/index.ts';
	import { resolve } from '$app/paths';
	import { sourceOptions } from '#lib/components/catalog/index.ts';
	import * as data from './sample-data.ts';
	import { nothing } from './fakes.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';
	import States from './States.svelte';

	const folder = 'ui';
	let place = $state(14);
	const options = [
		{ value: 'one', label: 'One' },
		{ value: 'two', label: 'Two' },
		{ value: 'off', label: 'Disabled', disabled: true },
		{ value: 'long', label: data.longText }
	];
	const manyOptions = Array.from({ length: 60 }, (_, index) => ({
		value: String(index),
		label: `Choice ${index + 1}`
	}));
	const images = {
		Square: data.squareImage,
		Wide: data.wideImage,
		Tall: data.tallImage,
		Missing: '',
		Broken: data.brokenImage
	};

	let chosen = $state('one');
	let many = $state('30');
	let checked = $state(['one']);
	let text = $state('Sample');
	let number = $state<number | null>(84);
	let combined = $state('two');
	let ticked = $state(true);
	let confirming = $state(false);
	let dialog = $state(false);
	let sheet = $state(false);
	let fullDialog = $state(false);
	let longDialog = $state(false);
	let area = $state('Sample text\nwith two lines.');

	let rangeFrom = $state(1980);
	let rangeTo = $state(2010);
</script>

<Sample {folder} name="Avatar">
	<State label="Picture"><Avatar src={data.squareImage} alt="Sample" name="Sample User" /></State>
	<State label="Wide picture">
		<Avatar src={data.wideImage} alt="Sample" name="Sample User" />
	</State>
	<State label="No picture"><Avatar src="" alt="Sample" name="Sample User" /></State>
	<State label="Broken picture">
		<Avatar src={data.brokenImage} alt="Sample" name="Sample User" />
	</State>
	<State label="No picture, no name"><Avatar src="" alt="Sample" name="" /></State>
</Sample>

<Sample {folder} name="Badge">
	<State label="Normal"><Badge>New</Badge></State>
	<State label="Long text"><Badge>{data.longText}</Badge></State>
</Sample>

<Sample {folder} name="BlankButtons"><BlankButtons count={3} /></Sample>

<Sample {folder} name="BlankChoices"><BlankChoices counts={[3, 2]} range /></Sample>

<Sample {folder} name="BlankHeader">
	{#each ['artist', 'review', 'list', 'profile', 'plain', 'title'] as const as kind (kind)}
		<State label={kind}><BlankHeader {kind} /></State>
	{/each}
</Sample>

<Sample {folder} name="BlankItem">
	<States
		of={{
			Card: 'card',
			'Labelled card': 'labelled-card',
			Line: 'line',
			Review: 'review',
			User: 'user'
		} as const}
	>
		{#snippet show(kind)}<BlankItem {kind} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="BlankItems"><BlankItems count={4} /></Sample>

<Sample {folder} name="BlankTabs"><BlankTabs count={4} /></Sample>

<Sample {folder} name="BlankText">
	<States of={{ Short: 'short', Medium: 'medium', Long: 'long', Full: 'full' } as const}>
		{#snippet show(size)}<BlankText {size} />{/snippet}
	</States>
</Sample>

<Sample {folder} name="Breadcrumbs">
	<State label="Normal">
		<Breadcrumbs
			trail={[
				{ name: 'Releases', href: resolve('/releases') },
				{ name: 'Sample Album', href: resolve('/releases/[id]', { id: 'sample-release' }) },
				{ name: 'Review by Sample User' }
			]}
		/>
	</State>
	<State label="Long text">
		<Breadcrumbs
			trail={[
				{ name: data.longText, href: resolve('/releases') },
				{ name: data.longText, href: resolve('/releases/[id]', { id: 'sample-release' }) },
				{ name: data.longText }
			]}
		/>
	</State>
</Sample>

<Sample {folder} name="Button">
	<State label="Normal"><Button>Press</Button></State>
	<State label="Primary"><Button kind="primary">Save</Button></State>
	<State label="Quiet"><Button kind="quiet">Remove</Button></State>
	<State label="Busy"><Button busy>Press</Button></State>
	<State label="Primary, busy"><Button kind="primary" busy>Save</Button></State>
	<State label="Disabled"><Button disabled>Press</Button></State>
	<State label="Primary, disabled"><Button kind="primary" disabled>Save</Button></State>
	<State label="Long text"><Button>{data.longText}</Button></State>
</Sample>

<Sample {folder} name="Checkbox">
	<State label="Chosen"><Checkbox label="Choice" name="chosen" bind:checked={ticked} /></State>
	<State label="Not chosen"><Checkbox label="Choice" name="not_chosen" checked={false} /></State>
	<State label="Disabled"><Checkbox label="Choice" name="off" checked={false} disabled /></State>
	<State label="Disabled and chosen"><Checkbox label="Choice" name="on" checked disabled /></State>
	<State label="Long text">
		<Checkbox label={data.longText} name="long_choice" checked={false} />
	</State>
</Sample>

<Sample {folder} name="CheckboxGroup">
	<State label="Normal">
		<CheckboxGroup legend="Choices" name="checkboxes" {options} bind:values={checked} />
	</State>
	<State label="Rows">
		<CheckboxGroup legend="Rows" name="rows" {options} rows bind:values={checked} />
	</State>
	<State label="Colored rows">
		<CheckboxGroup
			legend="Colored rows"
			name="colored_rows"
			options={sourceOptions(
				['Bandcamp', 'NPR', 'Pitchfork', 'Stereogum', 'The Needle Drop', 'Other'],
				[]
			)}
			rows
			values={['NPR']}
		/>
	</State>
	<State label="Many items">
		<CheckboxGroup legend="Many choices" name="many" options={manyOptions} values={['3']} />
	</State>
</Sample>

<Sample {folder} name="Cluster">
	<Cluster>
		{#each manyOptions as { value, label } (value)}<span>{label}</span>{/each}
	</Cluster>
</Sample>

<Sample {folder} name="Collection">
	<State label="Many items">
		<Collection items={manyOptions} key={({ value }) => value} label="Many items">
			{#snippet item({ label })}{label}{/snippet}
		</Collection>
	</State>
	<State label="Long word">
		<Collection items={[data.longWord]} key={(word) => word} label="Long word">
			{#snippet item(word)}{word}{/snippet}
		</Collection>
	</State>
	<State label="Rows">
		<Collection items={manyOptions.slice(0, 3)} key={({ value }) => value} label="Rows" rows>
			{#snippet item({ label })}{label}{/snippet}
		</Collection>
	</State>
</Sample>

<Sample {folder} name="Columns">
	<Columns>
		{#snippet side()}<p>Side</p>{/snippet}
		<p>Main</p>
	</Columns>
</Sample>

<Sample {folder} name="Combobox">
	<State label="Normal">
		<Combobox label="Choice" name="combobox" {options} bind:value={combined} />
	</State>
	<State label="Many items">
		<Combobox label="Many" name="many_combobox" options={manyOptions} value="30" />
	</State>
	<State label="Empty, with a message">
		<Combobox label="Choice" name="empty_combobox" options={[]} value="" message="Searching…" />
	</State>
	<State label="Disabled">
		<Combobox label="Choice" name="disabled_combobox" {options} value="two" disabled />
	</State>
</Sample>

<Sample {folder} name="ConfirmDialog">
	<Button onclick={() => (confirming = true)}>Open the question</Button>
	<ConfirmDialog
		bind:open={confirming}
		question="Delete it? This cannot be undone."
		onconfirm={() => {}}
	>
		Delete it
	</ConfirmDialog>
</Sample>

<Sample {folder} name="Dialog">
	<State label="Short">
		<Button onclick={() => (dialog = true)}>Open the dialog</Button>
		<Dialog title="A dialog" bind:open={dialog}>
			<p>Some text with <a href={resolve('/components')}>a link</a>.</p>
			<TextField label="Text" name="dialog_text" value="Sample" />
		</Dialog>
	</State>
	<State label="Full screen on phones">
		<Button onclick={() => (fullDialog = true)}>Open the full dialog</Button>
		<Dialog title="A full dialog" wide full bind:open={fullDialog}>
			<TextField label="Text" name="full_text" value="Sample" />
		</Dialog>
	</State>
	<State label="Long text">
		<Button onclick={() => (longDialog = true)}>Open the long dialog</Button>
		<Dialog title={data.longText} bind:open={longDialog}>
			{#each manyOptions as { value } (value)}<p>{data.longText}</p>{/each}
		</Dialog>
	</State>
</Sample>

<Sample {folder} name="Sheet">
	<Button onclick={() => (sheet = true)}>Open the sheet</Button>
	<Sheet title="A sheet" bind:open={sheet}>
		<TextField label="Text" name="sheet_text" value="Sample" />
		{#snippet actions()}
			<Button kind="primary" onclick={() => (sheet = false)}>Done</Button>
		{/snippet}
	</Sheet>
</Sample>

<Sample {folder} name="Disclosure">
	<State label="Closed">
		<Disclosure title="More" level={4}><p>What was hidden.</p></Disclosure>
	</State>
	<State label="Open">
		<Disclosure title="More" level={4} open><p>What was hidden.</p></Disclosure>
	</State>
</Sample>

<Sample {folder} name="ExternalLink">
	<State label="Normal">
		<ExternalLink href="https://example.com/not-visited">Another site</ExternalLink>
	</State>
	<State label="Not a web address">
		<ExternalLink href="javascript:void(0)">Only text</ExternalLink>
	</State>
</Sample>

<Sample {folder} name="Fact">
	<dl><Fact term="Status">Completed</Fact></dl>
</Sample>

<Sample {folder} name="FactList">
	<FactList>
		<Fact term="Status">Completed</Fact>
		<Fact term="Link"><a href="#ui-FactList">A link</a></Fact>
		<Fact term={data.longText}>{data.longText}</Fact>
	</FactList>
</Sample>

<Sample {folder} name="Figures">
	<Figures
		figures={[
			{ name: 'Escalated', value: 12, href: resolve('/admin/pending') },
			{ name: 'Sample Magazine', value: 12345 }
		]}
	/>
</Sample>

<Sample {folder} name="FileField">
	<State label="Normal"><FileField label="File" name="file" /></State>
	<State label="Disabled"><FileField label="File" name="disabled_file" disabled /></State>
</Sample>

<Sample {folder} name="Heading">
	{#each [1, 2, 3, 4] as const as level (level)}
		<Heading {level}>Heading of level {level}</Heading>
	{/each}
	<Heading level={2}>{data.longText}</Heading>
</Sample>

<Sample {folder} name="IconButton">
	<State label="Normal"><IconButton icon={Check} label="Check" /></State>
	<State label="With text on touch screens">
		<IconButton icon={Check} label="Check with text" text="Check" />
	</State>
	<State label="Quiet"><IconButton icon={Check} label="Quiet check" kind="quiet" /></State>
	<State label="Pressed"><IconButton icon={Check} label="Pressed check" pressed /></State>
	<State label="Busy"><IconButton icon={Check} label="Busy check" busy /></State>
	<State label="Disabled"><IconButton icon={Check} label="Disabled check" disabled /></State>
	<State label="Link">
		<IconButton icon={Check} label="Check link" href={resolve('/components')} />
	</State>
</Sample>

<Sample {folder} name="Image">
	<States of={images}>
		{#snippet show(src)}<Image {src} alt="Sample" />{/snippet}
	</States>
	<State label="Artist"><Image src={data.squareImage} alt="Sample" size="artist" /></State>
</Sample>

{#snippet menu()}
	<Menu label="Open the menu">
		<MenuItem href={resolve('/components')} current>Current page</MenuItem>
		<MenuItem href={resolve('/releases')}>A link</MenuItem>
		<MenuItem href={resolve('/tags')}>{data.longText}</MenuItem>
		<MenuSeparator />
		<MenuItem onselect={() => {}}>An action</MenuItem>
		<MenuItem onselect={() => {}} disabled>A disabled action</MenuItem>
	</Menu>
{/snippet}

<Sample {folder} name="Menu">
	{@render menu()}
</Sample>

<Sample {folder} name="MenuItem">
	{@render menu()}
</Sample>

<Sample {folder} name="MenuSeparator">
	{@render menu()}
</Sample>

<Sample {folder} name="Message">
	<State label="Status"><Message>It is saved.</Message></State>
	<State label="Error"><Message kind="error">Something went wrong.</Message></State>
	<State label="Long text"><Message kind="error">{data.longText}</Message></State>
</Sample>

<Sample {folder} name="NavLinks">
	<State label="Normal">
		<NavLinks
			label="Sample links"
			links={[
				{ href: resolve('/releases'), name: 'Releases', current: true },
				{ href: resolve('/artists'), name: 'Artists', current: false }
			]}
		/>
	</State>
	<State label="Divided">
		<NavLinks
			label="Divided sample links"
			links={[
				{ href: resolve('/reviews'), name: 'Reviews', current: true },
				{ href: resolve('/labels'), name: 'Labels', current: false, divided: true }
			]}
		/>
	</State>
	<State label="Many items">
		<NavLinks
			label="Many sample links"
			links={manyOptions.map(({ value, label }) => ({
				href: `?sample=${value}`,
				name: label,
				current: value === '2'
			}))}
		/>
	</State>
</Sample>

<Sample {folder} name="Pagination">
	<State label="In the middle">
		<Pagination label="Middle" page={place} pages={31} onshow={(page) => (place = page)} />
	</State>
	<State label="First"><Pagination label="First" page={1} pages={3} onshow={nothing} /></State>
	<State label="Last"><Pagination label="Last" page={3} pages={3} onshow={nothing} /></State>
	<State label="Without a count"><Pagination label="Uncounted" page={2} onshow={nothing} /></State>
</Sample>

<Sample {folder} name="Select">
	<State label="Normal">
		<Select label="Choice" name="select" {options} bind:value={chosen} />
	</State>
	<State label="Many items">
		<Select label="Many" name="many_select" options={manyOptions} bind:value={many} />
	</State>
	<State label="Disabled">
		<Select label="Choice" name="disabled_select" {options} value="two" disabled />
	</State>
</Sample>

<Sample {folder} name="Pending"><Pending><BlankText size="long" /></Pending></Sample>

<Sample {folder} name="RangeSlider">
	<RangeSlider
		label="Years"
		fromLabel="From year"
		toLabel="To year"
		min={1964}
		max={2026}
		bind:from={rangeFrom}
		bind:to={rangeTo}
	/>
</Sample>

<Sample {folder} name="ReadingPage">
	<ReadingPage><p>{data.longText}</p></ReadingPage>
</Sample>

<Sample {folder} name="Section">
	<State label="Normal">
		<Section title="Sample section"><p>Text <a href="/">Link</a></p></Section>
	</State>
</Sample>

<Sample {folder} name="Stack">
	<Stack>
		<p>One</p>
		<p>Two</p>
		<p>Three</p>
	</Stack>
</Sample>

<Sample {folder} name="TextArea">
	<State label="Normal"><TextArea label="Text" name="area" bind:value={area} /></State>
	<State label="Empty, with a hint">
		<TextArea label="Text" name="empty_area" value="" placeholder="Write here" />
	</State>
	<State label="Disabled">
		<TextArea label="Text" name="disabled_area" value="Sample" disabled />
	</State>
</Sample>

<Sample {folder} name="TextField">
	<State label="Normal"><TextField label="Text" name="text" bind:value={text} /></State>
	<State label="Empty, with a hint">
		<TextField label="Text" name="hint" value="" placeholder="2026-01-31" />
	</State>
	<State label="Required and empty (not valid)">
		<TextField label="Text" name="required" value="" required aria-invalid="true" />
	</State>
	<State label="Label beside it">
		<TextField label="Text" name="inline" inline value="Sample" />
	</State>
	<State label="Read only"><TextField label="Text" name="fixed" value="Sample" readonly /></State>
	<State label="Disabled"><TextField label="Text" name="disabled" value="Sample" disabled /></State>
	<State label="Number">
		<TextField label="Score" name="number" type="number" min={0} max={100} bind:value={number} />
	</State>
	<State label="Password">
		<TextField label="Password" name="password" type="password" autocomplete="off" value="sample" />
	</State>
	<State label="Search"><TextField label="Search" name="search" type="search" value="x" /></State>
	<State label="Web address">
		<TextField label="Address" name="url" type="url" value="https://example.com" />
	</State>
</Sample>

<Sample {folder} name="Waiting">
	<State label="Normal"><Waiting /></State>
	<State label="With the spinner turned on">
		<div style:--spinner-display="inline-block"><Waiting /></div>
	</State>
	<State label="With its own text">
		<Waiting>Looking it up. This can take 30 seconds.</Waiting>
	</State>
</Sample>
