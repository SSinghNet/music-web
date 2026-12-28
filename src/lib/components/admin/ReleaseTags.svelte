<script lang="ts">
	import X from '@lucide/svelte/icons/x';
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
		<ul class="tags" aria-label="Tags on this release">
			{#each release.tags as tag (tag.id)}
				<li>
					<span class="name"><TagLink {tag} /></span>
					<span class="source">
						{tag.source === 'TAG_SOURCE_MANUAL' ? 'added by hand' : 'from MusicBrainz'}
					</span>
					<span id={rowId(tag.id)}>
						<ActionButton
							icon={X}
							label="Remove tag {tag.name}"
							hint="Remove"
							kind="quiet"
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

<style>
	.tags {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.tags > li {
		display: flex;
		align-items: center;
		gap: var(--space-small);
	}

	.tags > li + li {
		border-block-start: var(--row-border);
	}

	.name {
		flex: 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.source {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
