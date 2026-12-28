<script lang="ts">
	import { listToListen, removeToListen, type ToListenRelease } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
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
					<div id={entry.id}>
						<ActionButton
							label="Remove {entry.release.title} from your listen list"
							action={() => remove(entry)}
						>
							Remove
						</ActionButton>
					</div>
				</ReleaseCard>
			{/snippet}
			{#snippet empty()}
				<p>Nothing to listen to yet. Add a release from its page.</p>
			{/snippet}
		</PagedCollection>
	</Stack>
</section>
