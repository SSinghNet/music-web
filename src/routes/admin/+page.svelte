<script lang="ts">
	import { IngestStatus, ScrapeJobs } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Heading, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Admin" />
	<section>
		<Heading level={2}>Ingest status</Heading>
		<IngestStatus />
	</section>
	<section>
		<Heading level={2}>Recent scrape jobs</Heading>
		<ScrapeJobs />
	</section>
</Stack>
