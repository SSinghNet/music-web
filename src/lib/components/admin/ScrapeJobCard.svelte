<script lang="ts">
	import type { ScrapeJob } from '#lib/api/admin.ts';
	import { Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { formatMoment } from './moment.ts';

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
		<div>{statuses[job.status]}</div>
		{#if job.started_at}<div>Started {formatMoment(job.started_at)}</div>{/if}
		{#if job.finished_at}<div>Finished {formatMoment(job.finished_at)}</div>{/if}
		<div>Pages asked for: {formatNumber(job.pages)}</div>
		<div>Releases found: {formatNumber(job.published)}</div>
		<div>Errors: {formatNumber(job.errors)}</div>
		{#if job.error}<div>{job.error}</div>{/if}
	</div>
	{#if job.sources.length > 0}
		<table>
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
		</table>
	{/if}
</Stack>
