<script lang="ts">
	import LogOut from '@lucide/svelte/icons/log-out';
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
		<p class="note">
			Each time you sign in, a session starts. Only its times are kept, not the device or place. A
			session you end can still be used for up to 15 minutes.
		</p>
		<Message>{message}</Message>
		<PagedCollection pager={sessions} label="Sessions" counted={false} rows>
			{#snippet item(entry)}
				{const started = $derived(formatMoment(entry.created_at))}
				<article class="session">
					<div class="times">
						<div class="used">
							<span>Last used {formatMoment(entry.last_used_at)}</span>
							{#if entry.current}<Badge>This session</Badge>{/if}
						</div>
						<div class="note">Started {started}</div>
					</div>
					<div id={entry.id}>
						<ActionButton
							icon={LogOut}
							kind="quiet"
							label={entry.current ? 'End this session' : `End the session started ${started}`}
							hint={entry.current ? 'End this session' : 'End session'}
							question={entry.current
								? 'End this session? You will be signed out here.'
								: `End the session started ${started}?`}
							action={() => end(entry)}
						>
							End session
						</ActionButton>
					</div>
				</article>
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

<style>
	.session {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-small);
	}

	.times {
		min-inline-size: 0;
	}

	.used {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-small);
	}

	.used :global(.badge) {
		font-size: var(--type-font-size);
	}

	.note {
		color: var(--color-text-muted);
		font-size: var(--font-size-small);
	}
</style>
