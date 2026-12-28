<script lang="ts">
	import { getReleaseState, markListened, unmarkListened } from '#lib/api/library.ts';
	import { ActionButton, Loaded } from '#lib/components/shared/index.ts';
	import { Cluster, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import ReleaseLists from './ReleaseLists.svelte';
	import ReviewEditor from './ReviewEditor.svelte';

	type Props = {
		releaseId: string;
		lists?: boolean;
		onreviewchange: () => Promise<void>;
		onlistenedchange?: () => void;
	};

	let { releaseId, lists = true, onreviewchange, onlistenedchange }: Props = $props();

	const mine = new Resource(() => getReleaseState(releaseId));
	const review = $derived(mine.value?.review);

	async function mark() {
		await markListened(releaseId);
		onlistenedchange?.();
		await refreshListened();
	}

	async function unmark() {
		await unmarkListened(releaseId);
		onlistenedchange?.();
		await refreshListened();
	}

	async function refreshListened() {
		const { listened_at, marked } = await getReleaseState(releaseId);
		if (mine.value) mine.value = { ...mine.value, listened_at, marked };
	}
</script>

<Stack>
	<Loaded resource={mine}>
		{#snippet children(state)}
			<Cluster>
				{#if review}
					<span>Listened, because you reviewed it</span>
					{#if state.marked}
						<span>Also marked as listened</span>
						<ActionButton action={unmark}>Remove mark</ActionButton>
					{/if}
				{:else}
					{#if state.listened_at}
						<span>Listened, marked {formatLocalDay(state.listened_at)}</span>
					{/if}
					<ActionButton action={state.listened_at ? unmark : mark}>
						{state.listened_at ? 'Unmark as listened' : 'Mark as listened'}
					</ActionButton>
				{/if}
			</Cluster>
			<ReviewEditor
				{releaseId}
				{review}
				onchange={async (changed) => {
					mine.value = { ...state, review: changed };
					await Promise.all([onreviewchange(), changed ? undefined : refreshListened()]);
				}}
			/>
		{/snippet}
	</Loaded>
	{#if lists}<ReleaseLists {releaseId} />{/if}
</Stack>
