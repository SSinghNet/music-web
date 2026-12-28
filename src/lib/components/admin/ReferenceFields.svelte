<script lang="ts">
	import type { MusicBrainzReference } from '#lib/api/admin.ts';
	import { ExternalLink, TextField } from '#lib/components/ui/index.ts';

	type Props = { reference: MusicBrainzReference; id?: string };

	let { reference = $bindable(), id }: Props = $props();

	const group = $derived(reference.release_group_id.trim());
</script>

<TextField
	{id}
	label="Release group ID"
	name="release_group_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.release_group_id}
/>
{#if group}
	<div>
		<ExternalLink href="https://musicbrainz.org/release-group/{encodeURIComponent(group)}">
			See its editions on MusicBrainz
		</ExternalLink>
	</div>
{/if}
<TextField
	label="Edition ID (only for one edition, such as a deluxe edition)"
	name="edition_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.edition_id}
/>
<TextField
	label="Recording ID (only for a track)"
	name="recording_id"
	autocomplete="off"
	spellcheck={false}
	bind:value={reference.recording_id}
/>
