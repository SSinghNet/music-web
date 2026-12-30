<script lang="ts">
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import { resolve } from '$app/paths';
	import { getIngestStatus, type BackgroundQueue } from '#lib/api/admin.ts';
	import { Figures, Heading, IconButton, Message, Section } from '#lib/components/ui/index.ts';
	import { formatMoment, formatNumber } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import Table from './Table.svelte';

	const ingest = new Latest(getIngestStatus);
	const queue = resolve('/admin/pending');
	const queueNames: Record<BackgroundQueue['kind'], string> = {
		BACKGROUND_QUEUE_KIND_UNSPECIFIED: 'Other',
		BACKGROUND_QUEUE_KIND_ARTIST_DETAILS: 'Artist details',
		BACKGROUND_QUEUE_KIND_RELEASE_LABELS: 'Labels of releases',
		BACKGROUND_QUEUE_KIND_LABEL_DETAILS: 'Label details',
		BACKGROUND_QUEUE_KIND_COVERS: 'Covers',
		BACKGROUND_QUEUE_KIND_SMALL_COVERS: 'Small covers',
		BACKGROUND_QUEUE_KIND_ARTIST_PHOTOS: 'Artist photos'
	};
</script>

<Section title="Ingest status">
	{#snippet aside()}
		<IconButton
			icon={RefreshCw}
			label="Refresh status"
			kind="quiet"
			busy={ingest.loading}
			onclick={ingest.load}
		/>
	{/snippet}
	<LookedUp latest={ingest}>
		{#snippet children(status)}
			<div>
				<Heading level={3}>Pending items</Heading>
				<Figures
					figures={[
						{
							name: 'Retrying',
							value: status.retrying_count,
							href: `${queue}?status=retrying`
						},
						{
							name: 'Escalated',
							value: status.escalated_count,
							href: `${queue}?status=escalated`
						}
					]}
				/>
			</div>
			<div>
				<Heading level={3}>Background queues</Heading>
				<Table>
					<thead>
						<tr>
							<th scope="col">Queue</th>
							<th scope="col">Done</th>
							<th scope="col">Waiting</th>
							<th scope="col">Retrying</th>
							<th scope="col">Next try</th>
						</tr>
					</thead>
					<tbody>
						{#each status.queues as { kind, done, waiting, retrying, next_retry_at } (kind)}
							<tr>
								<td>{queueNames[kind]}</td>
								<td class="number">{formatNumber(done)}</td>
								<td class="number">{formatNumber(waiting)}</td>
								<td class="number">{formatNumber(retrying)}</td>
								<td>{formatMoment(next_retry_at)}</td>
							</tr>
						{/each}
					</tbody>
				</Table>
			</div>
			<div>
				<Heading level={3}>Releases from each source</Heading>
				{#if status.sources.length > 0}
					<Figures
						figures={status.sources.map(({ source, releases }) => ({
							name: source,
							value: releases
						}))}
					/>
				{:else}
					<p>No releases yet.</p>
				{/if}
			</div>
			<div>
				<Heading level={3}>Kafka messages waiting</Heading>
				{#if status.lag_unavailable}
					<Message kind="error">Kafka could not be asked. Refresh to try again.</Message>
				{:else if status.lag.length > 0}
					<Table>
						<thead>
							<tr><th scope="col">Topic</th><th scope="col">Messages</th></tr>
						</thead>
						<tbody>
							{#each status.lag as { topic, messages } (topic)}
								<tr><td>{topic}</td><td>{formatNumber(messages)}</td></tr>
							{/each}
						</tbody>
					</Table>
				{:else}
					<p>No topics.</p>
				{/if}
			</div>
		{/snippet}
	</LookedUp>
</Section>

<style>
	.number {
		white-space: nowrap;
	}
</style>
