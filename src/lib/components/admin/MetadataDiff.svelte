<script lang="ts">
	import { untrack } from 'svelte';
	import {
		applyMetadataDiff,
		getMetadataDiff,
		type FieldDifference
	} from '#lib/api/admin-releases.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { ApiError } from '#lib/api/errors.ts';
	import { PlainText } from '#lib/components/library/index.ts';
	import { ActionForm } from '#lib/components/shared/index.ts';
	import { Button, CheckboxGroup, Message, Stack } from '#lib/components/ui/index.ts';
	import { describeDifference, fieldLabel } from './difference.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { busyMessage, lookupWaiting } from './reference.ts';
	import Table from './Table.svelte';

	type Props = { releaseId: string; onapplied: (release: Release) => void };

	let { releaseId, onapplied }: Props = $props();

	let diff = $state.raw<Latest<FieldDifference[]>>();
	let chosen = $state<string[]>([]);
	let applied = $state(false);

	const question = 'Apply this? It overwrites edits made by hand in these fields.';

	function compare() {
		chosen = [];
		applied = false;
		diff = new Latest(untrack(() => () => getMetadataDiff(releaseId)));
	}

	async function apply(fields: string[]) {
		applied = false;
		const release = await applyMetadataDiff(releaseId, fields);
		diff?.set(
			fields.length === 0
				? []
				: (diff.value ?? []).filter((difference) => !fields.includes(difference.field))
		);
		chosen = [];
		applied = true;
		onapplied(release);
	}

	async function applyChosen() {
		if (chosen.length === 0) throw new ApiError(400, 'Choose at least one field.');
		await apply([...chosen]);
	}
</script>

<Stack>
	<div>
		<Button busy={diff?.loading} onclick={compare}>Compare with MusicBrainz</Button>
	</div>
	<Message>{applied ? 'Changes applied.' : ''}</Message>
	{#if diff}
		<LookedUp latest={diff} waiting={lookupWaiting} busy={busyMessage}>
			{#snippet children(differences)}
				{#if differences.length > 0}
					<Table>
						<thead>
							<tr>
								<th scope="col">Field</th>
								<th scope="col">Here</th>
								<th scope="col">MusicBrainz</th>
							</tr>
						</thead>
						<tbody>
							{#each differences as { field, stored, current } (field)}
								{const texts = $derived(describeDifference(field, stored, current))}
								<tr>
									<th scope="row">{fieldLabel(field)}</th>
									<td><PlainText text={texts.stored} /></td>
									<td><PlainText text={texts.current} /></td>
								</tr>
							{/each}
						</tbody>
					</Table>
					<ActionForm
						label="Apply chosen fields"
						submitLabel="Apply chosen fields"
						action={applyChosen}
						{question}
						waiting={lookupWaiting}
						fields={{ fields: 'The choice' }}
					>
						<CheckboxGroup
							legend="Fields"
							name="field"
							options={differences.map(({ field }) => ({ value: field, label: fieldLabel(field) }))}
							bind:values={chosen}
						/>
					</ActionForm>
					<ActionForm
						label="Apply everything"
						submitLabel="Apply all"
						action={() => apply([])}
						{question}
						waiting={lookupWaiting}
					>
						<p>Or apply every difference.</p>
					</ActionForm>
				{:else if !applied}
					<p>No differences.</p>
				{/if}
			{/snippet}
		</LookedUp>
	{/if}
</Stack>
