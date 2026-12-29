<script lang="ts">
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import Check from '@lucide/svelte/icons/check';
	import { untrack } from 'svelte';
	import {
		getReleaseState,
		markListened,
		removeToListen,
		saveToListen,
		unmarkListened,
		type ReleaseState
	} from '#lib/api/library.ts';
	import { ChangeError, Loaded } from '#lib/components/shared/index.ts';
	import { BlankButtons, Cluster, IconButton, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatLocalDay } from '#lib/format.ts';
	import { Eager } from '#lib/state/eager.svelte.ts';
	import { showMyRelease } from '#lib/state/my-releases.svelte.ts';
	import { Resource } from '#lib/state/resource.svelte.ts';
	import { session } from '#lib/state/session.svelte.ts';
	import EditReview from './EditReview.svelte';

	type Props = {
		releaseId: string;
		resource?: Resource<ReleaseState>;
		onreviewchange: () => Promise<void>;
		onlistenedchange?: () => void;
	};

	let { releaseId, resource, onreviewchange, onlistenedchange }: Props = $props();

	const mine = untrack(() => resource) ?? new Resource(() => getReleaseState(releaseId));
	const me = session.profile?.id;
	const review = $derived(mine.value?.review);

	let message = $state('');

	function listenedHint({ listened_at, marked }: ReleaseState): string {
		if (review && marked) return 'Reviewed, and marked as listened. Press to remove the mark';
		if (review) return 'Listened, because you reviewed it';
		return listened_at ? `Listened, marked ${formatLocalDay(listened_at)}` : 'Mark as listened';
	}

	const isMarked = ({ marked, listened_at, review }: ReleaseState) =>
		marked || Boolean(listened_at && !review);

	const marks = new Eager(mine, {
		fetch: () => getReleaseState(releaseId),
		next: nextChange,
		take: (found, shown) => ({ ...found, review: shown.review }),
		onshow: (shown, settled) => {
			if (!onlistenedchange && me && me === session.profile?.id) showMyRelease(me, shown, settled);
		}
	});

	function nextChange(saved: ReleaseState, shown: ReleaseState) {
		const { marked, listened_at, to_listen_at } = shown;
		if (isMarked(saved) !== isMarked(shown)) {
			return async () => {
				await (isMarked(shown) ? markListened(releaseId) : unmarkListened(releaseId));
				onlistenedchange?.();
				return {
					...saved,
					marked,
					listened_at,
					to_listen_at: isMarked(shown) ? undefined : saved.to_listen_at
				};
			};
		}
		if (Boolean(saved.to_listen_at) === Boolean(to_listen_at)) return;
		return async () => {
			await (to_listen_at ? saveToListen(releaseId) : removeToListen(releaseId));
			return { ...saved, to_listen_at };
		};
	}

	const now = () => new Date().toISOString();

	const toggleListened = () =>
		marks.change((shown) =>
			isMarked(shown)
				? { ...shown, marked: false, listened_at: shown.review && shown.listened_at }
				: { ...shown, marked: true, listened_at: now(), to_listen_at: undefined }
		);

	const toggleToListen = () =>
		marks.change((shown) => ({ ...shown, to_listen_at: shown.to_listen_at ? undefined : now() }));
</script>

<Stack>
	<Loaded resource={mine}>
		{#snippet waiting()}<BlankButtons count={3} />{/snippet}
		{#snippet children(state)}
			<Cluster>
				<IconButton
					icon={Check}
					label="Listened"
					text="Listened"
					hint={listenedHint(state)}
					pressed={Boolean(review || state.listened_at)}
					locked={Boolean(review && !state.marked)}
					onclick={toggleListened}
				/>
				{#if state.to_listen_at || !state.listened_at}
					<IconButton
						icon={Bookmark}
						label="To listen"
						text="To listen"
						hint={state.to_listen_at ? 'Remove from your listen list' : 'Save to listen to later'}
						pressed={Boolean(state.to_listen_at)}
						onclick={toggleToListen}
					/>
				{/if}
				<EditReview
					{releaseId}
					{review}
					bind:message
					onchange={async (changed) => {
						mine.value = { ...state, review: changed };
						await Promise.all([onreviewchange(), marks.refresh()]);
					}}
				/>
			</Cluster>
		{/snippet}
	</Loaded>
	<ChangeError error={marks.error} />
	<Message>{message}</Message>
</Stack>
