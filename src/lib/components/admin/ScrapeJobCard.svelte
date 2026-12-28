<script lang="ts">
	import type { ScrapeJob } from '#lib/api/admin.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import { formatMoment, formatNumber } from '#lib/format.ts';
	import Table from './Table.svelte';

	let { job }: { job: ScrapeJob } = $props();

	const statuses: Record<ScrapeJob['status'], string> = {
		SCRAPE_JOB_STATUS_UNSPECIFIED: 'Unknown',
		SCRAPE_JOB_STATUS_STARTED: 'Running',
		SCRAPE_JOB_STATUS_COMPLETED: 'Completed',
		SCRAPE_JOB_STATUS_FAILED: 'Failed'
	};
</script>

<Stack as="article">
	<div>
		<div class="status">{statuses[job.status]}</div>
		<div class="muted">
			{#if job.started_at}<span>Started {formatMoment(job.started_at)}</span>{/if}
			{#if job.finished_at}<span>Finished {formatMoment(job.finished_at)}</span>{/if}
		</div>
		<div class="muted">
			<span>Pages asked for: {formatNumber(job.pages)}</span>
			<span>Releases found: {formatNumber(job.published)}</span>
			<span>Errors: {formatNumber(job.errors)}</span>
		</div>
		{#if job.error}<div class="error">{job.error}</div>{/if}
	</div>
	{#if job.sources.length > 0}
		<Table>
			<thead>
				<tr>
					<th scope="col">Site</th>
					<th scope="col">Releases found</th>
					<th scope="col">Failed fetches</th>
					<th scope="col">Error</th>
				</tr>
			</thead>
			<tbody>
				{#each job.sources as source (source.source)}
					<tr>
						<th scope="row">{source.source}</th>
						<td>{formatNumber(source.published)}</td>
						<td>{formatNumber(source.failed_fetches)}</td>
						<td>{source.error}</td>
					</tr>
				{/each}
			</tbody>
		</Table>
	{/if}
</Stack>

<style>
	.status {
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
	}

	.muted {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.error {
		color: var(--color-error);
		font-size: var(--font-size-small);
	}
</style>
