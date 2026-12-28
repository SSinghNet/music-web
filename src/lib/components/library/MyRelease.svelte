<script lang="ts">
	import {
		getReleaseState,
		markListened,
		removeToListen,
		saveToListen,
		unmarkListened
	} from '#lib/api/library.ts';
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
		await refreshMarks();
	}

	async function unmark() {
		await unmarkListened(releaseId);
		onlistenedchange?.();
		await refreshMarks();
	}

	async function save() {
		await saveToListen(releaseId);
		await refreshMarks();
	}

	async function unsave() {
		await removeToListen(releaseId);
		await refreshMarks();
	}

	async function refreshMarks() {
		const { listened_at, marked, to_listen_at } = await getReleaseState(releaseId);
		if (mine.value) mine.value = { ...mine.value, listened_at, marked, to_listen_at };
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
			{#if state.to_listen_at || !state.listened_at}
				<Cluster>
					{#if state.to_listen_at}
						<span>On your listen list</span>
					{/if}
					<ActionButton action={state.to_listen_at ? unsave : save}>
						{state.to_listen_at ? 'Remove from listen list' : 'Add to listen list'}
					</ActionButton>
				</Cluster>
			{/if}
			<ReviewEditor
				{releaseId}
				{review}
				onchange={async (changed) => {
					mine.value = { ...state, review: changed };
					await Promise.all([onreviewchange(), refreshMarks()]);
				}}
			/>
		{/snippet}
	</Loaded>
	{#if lists}<ReleaseLists {releaseId} />{/if}
</Stack>
