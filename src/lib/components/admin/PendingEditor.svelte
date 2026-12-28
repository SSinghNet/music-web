<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import {
		dismissPending,
		getPending,
		restorePending,
		retryPending,
		type PendingItem,
		type PendingStatus
	} from '#lib/api/admin-pending.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { PlainText } from '#lib/components/library/index.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import {
		Cluster,
		ExternalLink,
		Fact,
		FactList,
		Heading,
		Stack
	} from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatMoment } from '#lib/format.ts';
	import { Latest } from './latest.svelte.ts';
	import LookedUp from './LookedUp.svelte';
	import {
		isDismissed,
		isOpen,
		kindLabel,
		pendingArtists,
		pendingTitle,
		statusLabel
	} from './pending.ts';
	import ResolveForm from './ResolveForm.svelte';

	let { id }: { id: string } = $props();

	const pending = new Latest(untrack(() => () => getPending(id)));

	let region = $state<HTMLElement>();

	function show(change: Partial<PendingItem>) {
		const shown = pending.value;
		if (shown) pending.set({ ...shown, item: { ...shown.item, ...change } });
	}

	async function close(status: PendingStatus, releaseId?: string) {
		show({ status, next_retry_at: undefined, ...(releaseId ? { release_id: releaseId } : {}) });
		await restoreFocus([], region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Pending item">
	<LookedUp latest={pending}>
		{#snippet children(detail)}
			{const item = $derived(detail.item)}
			{const original = $derived(item.original)}
			{const open = $derived(isOpen(item))}
			{const artists = $derived(pendingArtists(item))}
			<Heading level={2}>{pendingTitle(item)}</Heading>
			{#if artists}<p>{artists}</p>{/if}
			<FactList>
				<Fact term="Kind">{kindLabel(item.kind)}</Fact>
				<Fact term="Status">{statusLabel(item.status)}</Fact>
				<Fact term="Tries">{item.retry_count}</Fact>
				{#if item.next_retry_at}
					<Fact term="Next try">{formatMoment(item.next_retry_at)}</Fact>
				{/if}
				<Fact term="Created">{formatMoment(item.created_at)}</Fact>
				{#if item.source}<Fact term="Source">{item.source}</Fact>{/if}
				{#if item.link}
					<Fact term="Link"><ExternalLink href={item.link}>{item.link}</ExternalLink></Fact>
				{/if}
			</FactList>
			{#if item.release_id}
				<Cluster>
					<a href={resolve('/releases/[id]', { id: item.release_id })}>See the release</a>
					<a href={resolve('/admin/releases/[id]', { id: item.release_id })}>
						{item.kind === 'PENDING_KIND_MISSING_COVER' ? 'Add a cover' : 'Edit the release'}
					</a>
				</Cluster>
			{/if}
			{#if original}
				<section>
					<Heading level={2}>Original text</Heading>
					<FactList>
						<Fact term="Title">{original.title}</Fact>
						<Fact term="Artists">{original.artists.join(', ')}</Fact>
						{#if typeLabel(original.type)}<Fact term="Type">{typeLabel(original.type)}</Fact>{/if}
						{#if original.reference_date}
							<Fact term="Date">{formatDate(original.reference_date)}</Fact>
						{/if}
						{#if original.score !== undefined}<Fact term="Score">{original.score}</Fact>{/if}
						{#if original.tags.length > 0}<Fact term="Tags">{original.tags.join(', ')}</Fact>{/if}
					</FactList>
					{#if original.review_markdown}
						<Heading level={3}>Old review</Heading>
						<PlainText text={original.review_markdown} />
					{/if}
				</section>
			{/if}
			<section>
				<Heading level={2}>Earlier tries</Heading>
				{#if detail.attempts.length > 0}
					<ul>
						{#each detail.attempts as attempt, index (index)}
							<li>{formatMoment(attempt.attempted_at)}: {attempt.error}</li>
						{/each}
					</ul>
				{:else}
					<p>None.</p>
				{/if}
			</section>
			{#if open}
				<section>
					<Heading level={2}>Actions</Heading>
					<Cluster>
						<ActionButton action={async () => show(await retryPending(item.id))}>
							Retry now
						</ActionButton>
						<ActionButton
							question="Dismiss this item? You can restore it later."
							action={async () => {
								await dismissPending(item.id);
								await close('PENDING_STATUS_DISMISSED');
							}}
						>
							Dismiss
						</ActionButton>
					</Cluster>
					{#if item.kind !== 'PENDING_KIND_MISSING_COVER'}
						<ResolveForm
							{item}
							onresolved={(release) => close('PENDING_STATUS_RESOLVED', release.id)}
						/>
					{/if}
				</section>
			{:else if isDismissed(item)}
				<section>
					<Heading level={2}>Actions</Heading>
					<ActionButton
						action={async () => {
							show(await restorePending(item.id));
							await restoreFocus([], region);
						}}
					>
						Restore
					</ActionButton>
				</section>
			{/if}
		{/snippet}
	</LookedUp>
</section>
