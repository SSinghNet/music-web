<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import {
		searchArtists,
		type ArtistCredit,
		type ArtistSummary,
		type Release
	} from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionForm, SearchPicker } from '#lib/components/shared/index.ts';
	import { Button, IconButton, Stack, TextField } from '#lib/components/ui/index.ts';
	import FormRow from './FormRow.svelte';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const uid = $props.id();

	const stored = $derived(JSON.stringify(release.artist_credits));
	let credits = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as ArtistCredit[]);
		return copy;
	});

	let found = $state.raw<ArtistSummary>();

	const fields = $derived({
		artist_credits: 'Artists',
		...Object.fromEntries(
			credits.flatMap((_, index) => [
				[`artist_credits.values[${index}].name`, `Name of artist ${index + 1}`],
				[`artist_credits.values[${index}].join_phrase`, `Text after artist ${index + 1}`]
			])
		)
	});

	async function remove(index: number) {
		credits.splice(index, 1);
		await restoreFocus([`${uid}-${index}`, `${uid}-${index - 1}`]);
	}

	async function save() {
		onsaved(await updateRelease(release.id, { artist_credits: { values: credits } }));
	}

	function add(event: SubmitEvent) {
		event.preventDefault();
		if (!found) return;
		credits.push({ artist_id: found.id, name: found.name, join_phrase: '' });
		found = undefined;
	}
</script>

<Stack>
	<ActionForm
		label="Artists"
		submitLabel="Save artists"
		action={save}
		doneMessage="Artists saved."
		{fields}
	>
		{#each credits as credit, index (index)}
			<FormRow legend="Artist {index + 1}">
				<TextField label="Name as credited" name="name" required bind:value={credit.name} />
				<TextField
					label="Text after the name, such as &quot; & &quot;"
					name="join_phrase"
					bind:value={credit.join_phrase}
				/>
				{#snippet actions()}
					<IconButton
						id="{uid}-{index}"
						icon={X}
						label="Remove {credit.name}"
						hint="Remove"
						kind="quiet"
						disabled={credits.length === 1}
						onclick={() => remove(index)}
					/>
				{/snippet}
			</FormRow>
		{/each}
	</ActionForm>
	<form aria-label="Add an artist" onsubmit={add}>
		<Stack>
			<SearchPicker
				label="Find an artist in the catalog"
				search={searchArtists}
				describe={({ name, disambiguation }) =>
					disambiguation ? `${name} (${disambiguation})` : name}
				bind:chosen={found}
			/>
			<div><Button type="submit">Add artist</Button></div>
		</Stack>
	</form>
</Stack>
