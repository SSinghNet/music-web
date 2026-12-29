<script lang="ts">
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import X from '@lucide/svelte/icons/x';
	import { resolve } from '$app/paths';
	import {
		dismissPending,
		restorePending,
		retryPending,
		type PendingItem
	} from '#lib/api/admin-pending.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { nextRowFocus, rowId } from './next-row.ts';
	import { formatMoment } from '#lib/format.ts';
	import {
		isDismissed,
		isOpen,
		kindLabel,
		pendingArtists,
		pendingTitle,
		statusLabel
	} from './pending.ts';

	type Props = { item: PendingItem; onchange: () => Promise<void> };

	let { item, onchange }: Props = $props();

	const title = $derived(pendingTitle(item));
	const artists = $derived(pendingArtists(item));

	async function change(work: (id: string) => Promise<unknown>) {
		const focusNext = nextRowFocus(item.id);
		await work(item.id);
		await onchange();
		await focusNext();
	}
</script>

<article class="pending-card">
	<div class="about">
		<a class="title" href={resolve('/admin/pending/[id]', { id: item.id })}>{title}</a>
		{#if artists}<div>{artists}</div>{/if}
		<div class="facts">
			<span class="kind">{kindLabel(item.kind)}, {statusLabel(item.status).toLowerCase()}</span>
			{#if item.source}<span>{item.source}</span>{/if}
			<span>Tries: {item.retry_count}</span>
			{#if item.next_retry_at}<span>Next try: {formatMoment(item.next_retry_at)}</span>{/if}
			<span>Created {formatMoment(item.created_at)}</span>
		</div>
	</div>
	{#if isOpen(item)}
		<div class="actions" id={rowId(item.id)}>
			<ActionButton
				icon={RefreshCw}
				label="Retry {title}"
				hint="Retry"
				kind="quiet"
				action={() => change(retryPending)}
			/>
			<ActionButton
				icon={X}
				label="Dismiss {title}"
				hint="Dismiss"
				kind="quiet"
				question="Dismiss {title}? You can restore it later."
				action={() => change(dismissPending)}
			>
				Dismiss
			</ActionButton>
		</div>
	{:else if isDismissed(item)}
		<div class="actions" id={rowId(item.id)}>
			<ActionButton
				icon={Undo2}
				label="Restore {title}"
				hint="Restore"
				kind="quiet"
				action={() => change(restorePending)}
			/>
		</div>
	{/if}
</article>

<style>
	.pending-card {
		display: flex;
		align-items: start;
		gap: var(--space-small);
	}

	.about {
		flex: 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.title {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	@media (hover: hover) {
		.title:hover {
			text-decoration: underline;
		}
	}

	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-medium);
		padding-block-start: calc(var(--space-small) / 2);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}

	.kind {
		color: var(--color-text);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		max-inline-size: 50%;
	}
</style>
