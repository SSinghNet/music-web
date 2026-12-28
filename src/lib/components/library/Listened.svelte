<script lang="ts">
	import { getListenedCount } from '#lib/api/account.ts';
	import { listListened, unmarkListened, type ListenedRelease } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ActionButton, Loaded, PagedCollection } from '#lib/components/shared/index.ts';
	import { Message, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay, formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { neighbours, restoreFocus } from './focus.ts';
	import { ReloadablePager } from './reloadable-pager.svelte.ts';

	const releases = keep('listened', () => new ReloadablePager(listListened));
	const total = keep('listened count', () => new Resource(getListenedCount));

	let region = $state<HTMLElement>();
	let message = $state('');

	async function unmark({ id, release, reviewed }: ListenedRelease) {
		message = '';
		const next = neighbours(
			releases.items.filter(({ marked }) => marked),
			id
		);
		await unmarkListened(id);
		message = reviewed
			? `The mark on ${release.title} is removed. It is still listened, because you reviewed it.`
			: `${release.title} is no longer marked as listened.`;
		await Promise.all([releases.reload(), total.load()]);
		await restoreFocus(next, region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Listened releases">
	<Stack>
		<Loaded resource={total}>
			{#snippet children(count)}
				<p>
					You have listened to {formatNumber(count)}
					{count === 1 ? 'release' : 'releases'}, counting those you reviewed.
				</p>
			{/snippet}
		</Loaded>
		<Message>{message}</Message>
		<PagedCollection pager={releases} label="Listened releases">
			{#snippet item(entry)}
				<ReleaseCard release={entry.release}>
					<div>
						{entry.marked ? 'Marked' : 'Reviewed, listened since'}
						{formatLocalDay(entry.markedAt)}
					</div>
					{#if entry.marked}
						{#if entry.reviewed}
							<div>Also reviewed, so it stays listened without the mark.</div>
						{/if}
						<div id={entry.id}>
							<ActionButton
								label={entry.reviewed
									? `Remove the mark on ${entry.release.title}`
									: `Unmark ${entry.release.title} as listened`}
								action={() => unmark(entry)}
							>
								{entry.reviewed ? 'Remove mark' : 'Unmark'}
							</ActionButton>
						</div>
					{/if}
				</ReleaseCard>
			{/snippet}
		</PagedCollection>
	</Stack>
</section>
