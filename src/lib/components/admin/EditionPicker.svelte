<script lang="ts">
	import { untrack } from 'svelte';
	import { listEditions, type MetadataEdition } from '#lib/api/admin.ts';
	import { Button } from '#lib/components/ui/index.ts';
	import { formatDate } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { busyMessage, lookupWaiting } from './reference.ts';
	import Table from './Table.svelte';

	type Props = { releaseGroupId: string; onchoose: (id: string) => void };

	let { releaseGroupId, onchoose }: Props = $props();

	const editions = new Latest(untrack(() => () => listEditions(releaseGroupId)));

	const describe = (edition: MetadataEdition) =>
		[
			edition.title,
			edition.disambiguation,
			formatDate(edition.date),
			edition.country,
			edition.format
		]
			.filter(Boolean)
			.join(', ');
</script>

<LookedUp
	latest={editions}
	waiting={lookupWaiting}
	busy={busyMessage}
	fields={{ id: 'Release group ID' }}
>
	{#snippet children(found)}
		{#if found.length > 0}
			<Table wide>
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
							<td>{edition.track_count || ''}</td>
							<td>{edition.status}</td>
							<td>
								<Button
									aria-label="Choose edition {describe(edition)}"
									onclick={() => onchoose(edition.id)}
								>
									Choose
								</Button>
							</td>
						</tr>
					{/each}
				</tbody>
			</Table>
		{:else}
			<p>No editions found.</p>
		{/if}
	{/snippet}
</LookedUp>
