<script lang="ts">
	import { AddRelease, AddReleaseForm, MetadataResults } from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Button, Cluster, Heading, Stack, TextField } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="MusicBrainz" />
	<section>
		<Heading level={2}>Search</Heading>
		<Stack>
			<form aria-label="Search MusicBrainz">
				<Cluster>
					<TextField
						label="Search MusicBrainz"
						name="q"
						type="search"
						maxlength={200}
						required
						bind:value={query}
					/>
					<Button type="submit">Search MusicBrainz</Button>
				</Cluster>
			</form>
			{#key data.query}
				{#if data.query}
					<MetadataResults query={data.query}>
						{#snippet actions(candidate)}
							{#if candidate.musicbrainz}
								<AddRelease reference={candidate.musicbrainz} title={candidate.title} />
							{/if}
						{/snippet}
					</MetadataResults>
				{/if}
			{/key}
		</Stack>
	</section>
	<section>
		<Heading level={2}>Add by ID</Heading>
		<AddReleaseForm />
	</section>
</Stack>
