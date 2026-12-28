<script lang="ts">
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import Check from '@lucide/svelte/icons/check';
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { untrack } from 'svelte';
	import {
		getReleaseState,
		markListened,
		removeToListen,
		saveToListen,
		unmarkListened,
		type ReleaseState
	} from '#lib/api/library.ts';
	import { ActionButton, Loaded } from '#lib/components/shared/index.ts';
	import { Cluster, Dialog, IconButton, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import ReviewEditor from './ReviewEditor.svelte';

	type Props = {
		releaseId: string;
		resource?: Resource<ReleaseState>;
		onreviewchange: () => Promise<void>;
		onlistenedchange?: () => void;
	};

	let { releaseId, resource, onreviewchange, onlistenedchange }: Props = $props();

	const uid = $props.id();

	const mine = untrack(() => resource) ?? new Resource(() => getReleaseState(releaseId));
	const review = $derived(mine.value?.review);

	let writing = $state(false);
	let message = $state('');

	function listenedHint({ listened_at, marked }: ReleaseState): string {
		if (review && marked) return 'Reviewed, and marked as listened. Press to remove the mark';
		if (review) return 'Listened, because you reviewed it';
		return listened_at ? `Listened, marked ${formatLocalDay(listened_at)}` : 'Mark as listened';
	}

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
				<ActionButton
					icon={Check}
					label="Listened"
					hint={listenedHint(state)}
					pressed={Boolean(review || state.listened_at)}
					locked={Boolean(review && !state.marked)}
					action={state.marked || state.listened_at ? unmark : mark}
				/>
				{#if state.to_listen_at || !state.listened_at}
					<ActionButton
						icon={Bookmark}
						label="To listen"
						hint={state.to_listen_at ? 'Remove from your listen list' : 'Save to listen to later'}
						pressed={Boolean(state.to_listen_at)}
						action={state.to_listen_at ? unsave : save}
					/>
				{/if}
				<IconButton
					id={uid}
					icon={SquarePen}
					label={review ? 'Edit your review' : 'Write a review'}
					onclick={() => {
						message = '';
						writing = true;
					}}
				/>
			</Cluster>
			<Dialog
				title="Your review"
				wide
				bind:open={writing}
				returnFocus={() => document.getElementById(uid)}
			>
				<ReviewEditor
					{releaseId}
					{review}
					onchange={async (changed) => {
						mine.value = { ...state, review: changed };
						await Promise.all([onreviewchange(), refreshMarks()]);
						message = changed ? 'Review saved.' : 'Review deleted.';
					}}
					onfinish={() => (writing = false)}
				/>
			</Dialog>
		{/snippet}
	</Loaded>
	<Message>{writing ? '' : message}</Message>
</Stack>
