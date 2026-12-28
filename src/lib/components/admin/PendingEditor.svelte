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
	import { ActionButton, PageTitle } from '#lib/components/shared/index.ts';
	import {
		Columns,
		ExternalLink,
		Fact,
		FactList,
		Heading,
		Section
	} from '#lib/components/ui/index.ts';
	import { typeLabel } from '#lib/filters.ts';
	import { formatDate, formatMoment } from '#lib/format.ts';
	import EditorHeader from './EditorHeader.svelte';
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

	const parents = [
		{ name: 'Admin', href: resolve('/admin') },
		{ name: 'Pending', href: `${resolve('/admin/pending')}?status=retrying&status=escalated` }
	];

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
	{#if !pending.value}<PageTitle title="Pending item" />{/if}
	<LookedUp latest={pending}>
		{#snippet children(detail)}
			{const item = $derived(detail.item)}
			{const original = $derived(item.original)}
			{const open = $derived(isOpen(item))}
			<EditorHeader
				kind={kindLabel(item.kind)}
				title={pendingTitle(item)}
				note={pendingArtists(item)}
				{parents}
			>
				<span class="status">{statusLabel(item.status)}</span>
				{#if item.source}<span>{item.source}</span>{/if}
				{#if item.release_id}
					<a href={resolve('/releases/[id]', { id: item.release_id })}>See the release</a>
					<a href={resolve('/admin/releases/[id]', { id: item.release_id })}>
						{item.kind === 'PENDING_KIND_MISSING_COVER' ? 'Add a cover' : 'Edit the release'}
					</a>
				{/if}
				{#snippet actions()}
					{#if open}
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
					{:else if isDismissed(item)}
						<ActionButton
							action={async () => {
								show(await restorePending(item.id));
								await restoreFocus([], region);
							}}
						>
							Restore
						</ActionButton>
					{/if}
				{/snippet}
			</EditorHeader>
			<Columns>
				{#if original}
					<Section title="Original text">
						<FactList>
							<Fact term="Title">{original.title}</Fact>
							<Fact term="Artists">{original.artists.join(', ')}</Fact>
							{#if typeLabel(original.type)}
								<Fact term="Type">{typeLabel(original.type)}</Fact>
							{/if}
							{#if original.reference_date}
								<Fact term="Date">{formatDate(original.reference_date)}</Fact>
							{/if}
							{#if original.score !== undefined}<Fact term="Score">{original.score}</Fact>{/if}
							{#if original.tags.length > 0}
								<Fact term="Tags">{original.tags.join(', ')}</Fact>
							{/if}
							{#if item.link}
								<Fact term="Link"><ExternalLink href={item.link}>{item.link}</ExternalLink></Fact>
							{/if}
						</FactList>
						{#if original.review_markdown}
							<div class="review">
								<Heading level={3}>Old review</Heading>
								<PlainText text={original.review_markdown} />
							</div>
						{/if}
					</Section>
				{/if}
				{#if open && item.kind !== 'PENDING_KIND_MISSING_COVER'}
					<ResolveForm
						{item}
						onresolved={(release) => close('PENDING_STATUS_RESOLVED', release.id)}
					/>
				{/if}
				{#snippet side()}
					<Section title="Earlier tries">
						<FactList>
							<Fact term="Tries">{item.retry_count}</Fact>
							{#if item.next_retry_at}
								<Fact term="Next try">{formatMoment(item.next_retry_at)}</Fact>
							{/if}
							<Fact term="Created">{formatMoment(item.created_at)}</Fact>
							{#if item.link && !original}
								<Fact term="Link"><ExternalLink href={item.link}>{item.link}</ExternalLink></Fact>
							{/if}
						</FactList>
						{#if detail.attempts.length > 0}
							<ul class="attempts">
								{#each detail.attempts as attempt, index (index)}
									<li>
										<div class="moment">{formatMoment(attempt.attempted_at)}</div>
										{attempt.error}
									</li>
								{/each}
							</ul>
						{:else}
							<p>None.</p>
						{/if}
					</Section>
				{/snippet}
			</Columns>
		{/snippet}
	</LookedUp>
</section>

<style>
	.status {
		border: var(--type-border);
		border-radius: var(--card-radius);
		padding: 0 0.5em;
	}

	.review {
		max-inline-size: var(--reading-width);
		margin-block-start: var(--space-medium);
	}

	.attempts {
		margin: var(--space-medium) 0 0;
		padding: 0;
		list-style: none;
	}

	.attempts > li {
		padding-block: var(--row-padding);
	}

	.attempts > li + li {
		border-block-start: var(--row-border);
	}

	.moment {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
