<script lang="ts">
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import { resolve } from '$app/paths';
	import { getIngestStatus, type BackgroundQueue } from '#lib/api/admin.ts';
	import { Figures, Heading, IconButton, Message, Section } from '#lib/components/ui/index.ts';
	import { formatMoment, formatNumber } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import { queueName, queueSlug } from './queues.ts';
	import Table from './Table.svelte';

	const ingest = new Latest(getIngestStatus);
	const queue = resolve('/admin/pending');

	const withNames = (status: BackgroundQueue) => ({
		...status,
		name: queueName(status.kind),
		slug: queueSlug(status.kind)
	});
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
							<th scope="col">Failed</th>
						</tr>
					</thead>
					<tbody>
						{#each status.queues.map(withNames) as { kind, name, slug, done, waiting, retrying, failed, next_retry_at } (kind)}
							<tr>
								<td>
									{name}
									{#if next_retry_at}
										<div class="next">Next try: {formatMoment(next_retry_at)}</div>
									{/if}
								</td>
								<td class="number">{formatNumber(done)}</td>
								<td class="number">{formatNumber(waiting)}</td>
								<td class="number">{formatNumber(retrying)}</td>
								<td class="number">
									{#if failed > 0 && slug}
										<a
											href={resolve('/admin/queues/[queue]', { queue: slug })}
											aria-label="{formatNumber(failed)} failed in {name}"
										>
											{formatNumber(failed)}
										</a>
									{:else}
										{formatNumber(failed)}
									{/if}
								</td>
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
	.next {
		color: var(--color-text-muted);
	}

	.number {
		white-space: nowrap;
	}
</style>
