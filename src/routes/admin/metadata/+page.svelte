<script lang="ts">
	import {
		AddRelease,
		AddReleaseForm,
		MetadataResults,
		SearchForm
	} from '#lib/components/admin/index.ts';
	import { PageTitle } from '#lib/components/shared/index.ts';
	import { Columns, Section, Stack } from '#lib/components/ui/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $derived(data.query);
</script>

<Stack>
	<PageTitle title="MusicBrainz" />
	<Columns>
		<Section title="Search">
			<Stack>
				<SearchForm label="Search MusicBrainz" name="q" required bind:value={query} />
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
		</Section>
		{#snippet side()}<Section title="Add by ID"><AddReleaseForm /></Section>{/snippet}
	</Columns>
</Stack>
