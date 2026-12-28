<script lang="ts">
	import { addReleaseTag, removeReleaseTag } from '#lib/api/admin-releases.ts';
	import type { Release } from '#lib/api/catalog.ts';
	import { TagLink } from '#lib/components/catalog/index.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import { Stack, TextField } from '#lib/components/ui/index.ts';
	import { nextRowFocus, rowId } from './next-row.ts';

	type Props = { release: Release; onchange: () => Promise<void> };

	let { release, onchange }: Props = $props();

	let name = $state('');

	async function add() {
		await addReleaseTag(release.id, name);
		name = '';
		await onchange();
	}
</script>

<Stack>
	{#if release.tags.length > 0}
		<ul aria-label="Tags on this release">
			{#each release.tags as tag (tag.id)}
				<li>
					<TagLink {tag} />
					{tag.source === 'TAG_SOURCE_MANUAL' ? 'added by hand' : 'from MusicBrainz'}
					<span id={rowId(tag.id)}>
						<ActionButton
							label="Remove tag {tag.name}"
							question="Remove the tag {tag.name} from this release?"
							action={async () => {
								const focusNext = nextRowFocus(tag.id);
								await removeReleaseTag(release.id, tag.id);
								await onchange();
								await focusNext();
							}}
						>
							Remove
						</ActionButton>
					</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p>No tags.</p>
	{/if}
	<ActionForm
		label="Add a tag"
		submitLabel="Add tag"
		action={add}
		doneMessage="Tag added."
		fields={{ name: 'Tag' }}
	>
		<TextField label="Tag" name="name" required maxlength={100} bind:value={name} />
	</ActionForm>
</Stack>
