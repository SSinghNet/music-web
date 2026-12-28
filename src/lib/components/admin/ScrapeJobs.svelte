<script lang="ts">
	import { listScrapeJobs } from '#lib/api/admin.ts';
	import { PagedCollection } from '#lib/components/shared/index.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';
	import ScrapeJobCard from './ScrapeJobCard.svelte';

	const jobs = new Pager(listScrapeJobs);
</script>

<PagedCollection pager={jobs} label="Scrape jobs" rows>
	{#snippet item(job)}<ScrapeJobCard {job} />{/snippet}
</PagedCollection>
