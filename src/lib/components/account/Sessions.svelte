<script lang="ts">
	import {
		endOtherSessions,
		endSession,
		listSessions,
		type SignInSession
	} from '#lib/api/account.ts';
	import { neighbours, restoreFocus } from '#lib/components/library/focus.ts';
	import { ReloadablePager } from '#lib/components/library/index.ts';
	import { ActionButton, PagedCollection } from '#lib/components/shared/index.ts';
	import { Badge, Message, Stack } from '#lib/components/ui/index.ts';
	import { formatMoment } from '#lib/format.ts';
	import { session } from '#lib/state/session.svelte.ts';

	let { signOut = session.signOut }: { signOut?: () => Promise<void> } = $props();

	const sessions = new ReloadablePager(listSessions);

	let region = $state<HTMLElement>();
	let message = $state('');

	async function end({ id, current }: SignInSession) {
		message = '';
		if (current) return signOut();
		const next = neighbours(sessions.items, id);
		await endSession(id);
		message = 'The session is ended.';
		await sessions.reload();
		await restoreFocus(next, region);
	}

	async function endOthers() {
		message = '';
		const ended = await endOtherSessions();
		message = ended === 1 ? '1 other session is ended.' : `${ended} other sessions are ended.`;
		await sessions.reload();
		await restoreFocus([], region);
	}
</script>

<section bind:this={region} tabindex="-1" aria-label="Your sessions">
	<Stack>
		<p>
			Each time you sign in, a session starts. Only its times are kept, not the device or place. A
			session you end can still be used for up to 15 minutes.
		</p>
		{#if message}<Message>{message}</Message>{/if}
		<PagedCollection pager={sessions} label="Sessions">
			{#snippet item(entry)}
				{const started = $derived(formatMoment(entry.created_at))}
				<Stack as="article">
					<div>
						{#if entry.current}<div><Badge>This session</Badge></div>{/if}
						<div>Started: {started}</div>
						<div>Last used: {formatMoment(entry.last_used_at)}</div>
					</div>
					<div id={entry.id}>
						<ActionButton
							label={entry.current ? 'End this session' : `End the session started ${started}`}
							question={entry.current
								? 'End this session? You will be signed out here.'
								: `End the session started ${started}?`}
							action={() => end(entry)}
						>
							End session
						</ActionButton>
					</div>
				</Stack>
			{/snippet}
		</PagedCollection>
		{#if sessions.total > 1}
			<div>
				<ActionButton
					question="End all your other sessions? You stay signed in here."
					action={endOthers}
				>
					End all other sessions
				</ActionButton>
			</div>
		{/if}
	</Stack>
</section>
