<script lang="ts">
	import { IngestStatus, ScrapeJobs, Sections } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Section, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Admin" />
	<Sections>
		<IngestStatus />
		<Section title="Recent scrape jobs"><ScrapeJobs /></Section>
	</Sections>
</Stack>
