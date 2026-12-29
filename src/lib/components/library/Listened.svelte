<script lang="ts">
	import { getListenedCount } from '#lib/api/account.ts';
	import { listListened, type ListenedRelease } from '#lib/api/library.ts';
	import { ReleaseCard } from '#lib/components/catalog/index.ts';
	import { Loaded, PagedCollection } from '#lib/components/shared/index.ts';
	import { BlankText, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatNumber } from '#lib/format.ts';
	import { keep } from '#lib/state/kept.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { neighbours, restoreFocus } from './focus.ts';
	import { Pager } from '#lib/state/pager.svelte.ts';

	const releases = keep('listened', () => new Pager(listListened));
	const total = keep('listened count', () => new Resource(getListenedCount));

	let region = $state<HTMLElement>();
	let message = $state('');

	async function refresh({ id, release }: ListenedRelease) {
		message = '';
		const next = neighbours(releases.items, id);
		await Promise.all([releases.reload(), total.load()]);
		if (releases.items.some((item) => item.id === id)) return;
		message = `${release.title} is no longer listened.`;
		await restoreFocus(next, region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Listened releases">
	<Stack>
		<Loaded resource={total}>
			{#snippet waiting()}<p class="count"><BlankText size="long" /></p>{/snippet}
			{#snippet children(count)}
				<p class="count">
					You have listened to {formatNumber(count)}
					{count === 1 ? 'release' : 'releases'}, counting those you reviewed.
				</p>
			{/snippet}
		</Loaded>
		<Message>{message}</Message>
		<PagedCollection pager={releases} label="Listened releases" range={false} blank="card">
			{#snippet item(entry)}
				<ReleaseCard
					release={entry.release}
					listened
					checkId={entry.id}
					onchange={() => refresh(entry)}
				/>
			{/snippet}
			{#snippet empty()}<p class="count">Nothing here yet.</p>{/snippet}
		</PagedCollection>
	</Stack>
</section>

<style>
	.count {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
