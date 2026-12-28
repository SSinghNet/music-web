<script lang="ts">
	import { listListened, unmarkListened } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { neighbours, restoreFocus } from './focus.ts';
	import { ReloadablePager } from './reloadable-pager.svelte.ts';

	const releases = new ReloadablePager(listListened);

	let region = $state<HTMLElement>();

	async function unmark(id: string) {
		const next = neighbours(releases.items, id);
		await unmarkListened(id);
		await releases.reload();
		await restoreFocus(next, region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Listened releases">
	<PagedCollection pager={releases} label="Listened releases">
		{#snippet item({ id, release, markedAt })}
			<ReleaseCard {release}>
				<div>Marked {formatLocalDay(markedAt)}</div>
				<div {id}>
					<ActionButton label="Unmark {release.title} as listened" action={() => unmark(id)}>
						Unmark
					</ActionButton>
				</div>
			</ReleaseCard>
		{/snippet}
	</PagedCollection>
</section>
