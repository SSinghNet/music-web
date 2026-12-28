<script lang="ts">
	import { resolve } from '$app/paths';
	import { getIngestStatus } from '#lib/api/admin.ts';
	import { Button, Fact, FactList, Heading, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';

	const ingest = new Latest(getIngestStatus);
	const queue = resolve('/admin/pending');
</script>

<Stack>
	<LookedUp latest={ingest}>
		{#snippet children(status)}
			<section>
				<Heading level={3}>Pending items</Heading>
				<FactList>
					<Fact term="Retrying">
						<a href="{queue}?status=retrying">{formatNumber(status.retrying_count)}</a>
					</Fact>
					<Fact term="Escalated">
						<a href="{queue}?status=escalated">{formatNumber(status.escalated_count)}</a>
					</Fact>
				</FactList>
			</section>
			<section>
				<Heading level={3}>Kafka messages waiting</Heading>
				{#if status.lag_unavailable}
					<Message kind="error">Kafka could not be asked. Refresh to try again.</Message>
				{:else if status.lag.length > 0}
					<FactList>
						{#each status.lag as { topic, messages } (topic)}
							<Fact term={topic}>{formatNumber(messages)}</Fact>
						{/each}
					</FactList>
				{:else}
					<p>No topics.</p>
				{/if}
			</section>
			<section>
				<Heading level={3}>Releases from each source</Heading>
				{#if status.sources.length > 0}
					<FactList>
						{#each status.sources as { source, releases } (source)}
							<Fact term={source}>{formatNumber(releases)}</Fact>
						{/each}
					</FactList>
				{:else}
					<p>No releases yet.</p>
				{/if}
			</section>
			<div><Button disabled={ingest.loading} onclick={ingest.load}>Refresh status</Button></div>
		{/snippet}
	</LookedUp>
</Stack>
