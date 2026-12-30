<script lang="ts">
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import { resolve } from '$app/paths';
	import type { QueueFailure } from '#lib/api/admin.ts';
	import { ActionButton } from '#lib/components/shared/index.ts';
	import { formatMoment } from '#lib/format.ts';
	import { rowId } from './next-row.ts';

	type Props = { failure: QueueFailure; onretry: () => Promise<void> };

	let { failure, onretry }: Props = $props();

	const name = $derived(failure.name || 'Untitled');
	const address = $derived.by(() => {
		const { pending_item_id, release_id, artist_id, record_label_id } = failure;
		if (pending_item_id) return resolve('/admin/pending/[id]', { id: pending_item_id });
		if (release_id) return resolve('/admin/releases/[id]', { id: release_id });
		if (artist_id) return resolve('/admin/artists/[id]', { id: artist_id });
		if (record_label_id) return resolve('/admin/labels/[id]', { id: record_label_id });
		return undefined;
	});
</script>

<article class="failure">
	<div class="about">
		{#if address}
			<a class="name" href={address}>{name}</a>
		{:else}
			<span class="name">{name}</span>
		{/if}
		{#if failure.error}<div>{failure.error}</div>{/if}
		{#if failure.failed_at}
			<div class="facts">Failed {formatMoment(failure.failed_at)}</div>
		{/if}
	</div>
	<div id={rowId(failure.id)}>
		<ActionButton
			icon={RefreshCw}
			label="Retry {name}"
			hint="Retry"
			kind="quiet"
			action={onretry}
		/>
	</div>
</article>

<style>
	.failure {
		display: flex;
		align-items: start;
		gap: var(--space-small);
	}

	.about {
		flex: 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}

	.name {
		color: var(--color-text);
		font-size: var(--font-size-title);
		font-weight: var(--font-weight-strong);
		text-decoration: none;
	}

	@media (hover: hover) {
		a.name:hover {
			text-decoration: underline;
		}
	}

	.facts {
		padding-block-start: calc(var(--space-small) / 2);
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
