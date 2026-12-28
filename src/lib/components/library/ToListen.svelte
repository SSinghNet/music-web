<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { listToListen, removeToListen, type ToListenRelease } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { neighbours, restoreFocus } from './focus.ts';
	import { ReloadablePager } from './reloadable-pager.svelte.ts';

	const releases = keep('to listen', () => new ReloadablePager(listToListen));

	let region = $state<HTMLElement>();
	let message = $state('');

	async function remove({ id, release }: ToListenRelease) {
		message = '';
		const next = neighbours(releases.items, id);
		await removeToListen(id);
		await releases.reload();
		message = `${release.title} is no longer on your listen list.`;
		await restoreFocus(next, region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Releases to listen to">
	<Stack>
		<Message>{message}</Message>
		<PagedCollection pager={releases} label="Releases to listen to">
			{#snippet item(entry)}
				<ReleaseCard release={entry.release}>
					<div class="saved" id={entry.id}>
						<span>{entry.savedAt ? `Saved ${formatLocalDay(entry.savedAt)}` : ''}</span>
						<ActionButton
							icon={X}
							label="Remove {entry.release.title} from your listen list"
							hint="Remove"
							kind="quiet"
							action={() => remove(entry)}
						/>
					</div>
				</ReleaseCard>
			{/snippet}
			{#snippet empty()}
				<p class="none">Nothing to listen to yet. Add a release from its page.</p>
			{/snippet}
		</PagedCollection>
	</Stack>
</section>

<style>
	.none {
		color: var(--color-text-muted);
	}

	.saved {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-block: calc(-1 * var(--space-small));
	}
</style>
