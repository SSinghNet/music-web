<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import { updateRelease } from '#lib/api/admin-releases.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { IconButton, TextField } from '#lib/components/ui/index.ts';
	import { formatDuration } from '#lib/format.ts';
	import FormRow from './FormRow.svelte';
	import {
		lengthChange,
		lengthPattern,
		mediaChanges,
		mediaDraft,
		type MediumDraft
	} from './tracks.ts';

	type Props = { release: Release; onsaved: (release: Release) => void };

	let { release, onsaved }: Props = $props();

	const uid = $props.id();

	const stored = $derived(
		JSON.stringify({ length: formatDuration(release.duration), media: mediaDraft(release.media) })
	);
	let draft = $derived.by(() => {
		const copy = $state(JSON.parse(stored) as { length: string; media: MediumDraft[] });
		return copy;
	});

	const changes = $derived(mediaChanges(release.media, draft.media));
	const fields = $derived({
		duration: 'Length of the release',
		...Object.fromEntries(
			changes.flatMap((medium, index) =>
				medium.tracks.flatMap(({ position }, place) => {
					const path = `media.values[${index}].tracks[${place}]`;
					const name = placeName(medium.position, place);
					return [
						[`${path}.title`, `Title of ${name}`],
						[`${path}.duration`, `Length of ${name}`],
						[`${path}.position`, `Position ${position}`]
					];
				})
			)
		)
	});

	function mediumName(position: number): string {
		const medium = release.media.find((other) => other.position === position);
		return [`${medium?.format || 'Disc'} ${position}`, medium?.title].filter(Boolean).join(': ');
	}

	function placeName(position: number, place: number): string {
		const track = release.media.find((other) => other.position === position)?.tracks[place];
		return `track ${track?.number || track?.position}, ${mediumName(position)}`;
	}

	async function move(medium: MediumDraft, from: number, to: number, controls: string[]) {
		const [track] = medium.tracks.splice(from, 1);
		medium.tracks.splice(to, 0, track);
		await restoreFocus(controls);
	}

	async function save() {
		onsaved(
			await updateRelease(release.id, {
				duration: lengthChange(release.duration, draft.length),
				media: changes.length > 0 ? { values: changes } : undefined
			})
		);
	}
</script>

<ActionForm
	label="Tracks and length"
	submitLabel="Save tracks and length"
	action={save}
	doneMessage="Tracks and length saved."
	{fields}
>
	<p>Write a length as minutes and seconds, such as 3:05. Leave it empty if it is not known.</p>
	<TextField
		label="Length of the release"
		name="duration"
		pattern={lengthPattern}
		title="Minutes and seconds, such as 3:05"
		bind:value={draft.length}
	/>
	{#each draft.media as medium (medium.position)}
		<fieldset>
			<legend>{mediumName(medium.position)}</legend>
			<ol class="tracks">
				{#each medium.tracks as track, place (track.position)}
					{const name = $derived(placeName(medium.position, place))}
					{const id = $derived(`${uid}-${medium.position}-${track.position}`)}
					<li>
						<FormRow>
							<TextField
								label="Title"
								aria-label="Title of {name}"
								name="title"
								required
								bind:value={track.title}
							/>
							<TextField
								label="Length"
								aria-label="Length of {name}"
								name="length"
								pattern={lengthPattern}
								title="Minutes and seconds, such as 3:05"
								bind:value={track.length}
							/>
							{#snippet actions()}
								<IconButton
									id="{id}-up"
									icon={ArrowUp}
									label="Move {track.title} up"
									hint="Up"
									kind="quiet"
									disabled={place === 0}
									onclick={() => move(medium, place, place - 1, [`${id}-up`, `${id}-down`])}
								/>
								<IconButton
									id="{id}-down"
									icon={ArrowDown}
									label="Move {track.title} down"
									hint="Down"
									kind="quiet"
									disabled={place === medium.tracks.length - 1}
									onclick={() => move(medium, place, place + 1, [`${id}-down`, `${id}-up`])}
								/>
							{/snippet}
						</FormRow>
					</li>
				{/each}
			</ol>
		</fieldset>
	{:else}
		<p>No tracks.</p>
	{/each}
</ActionForm>

<style>
	.tracks {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-small);
		margin: 0;
		padding-inline-start: var(--space-large);
	}

	.tracks > li::marker {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
		font-variant-numeric: tabular-nums;
	}
</style>
