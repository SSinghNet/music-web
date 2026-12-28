<script lang="ts">
	import { resolve } from '$app/paths';
	import { deleteUserPicture, liftLoginBlock, updateUser, type User } from '#lib/api/admin.ts';
	import { restoreFocus } from '#lib/components/library/focus.ts';
	import { ActionButton, ActionForm } from '#lib/components/shared/index.ts';
	import {
		Avatar,
		Badge,
		Cluster,
		Fact,
		FactList,
		Heading,
		Stack,
		TextArea,
		TextField
	} from '#lib/components/ui/index.ts';
	import { formatMoment, formatNumber } from '#lib/format.ts';
	import { session } from '#lib/state/session.svelte.ts';

	type Props = { user: User; onchange: (user: User) => void };

	let { user, onchange }: Props = $props();

	const own = $derived(session.profile?.id === user.id);
	const storedUsername = $derived(user.profile.username);
	const storedName = $derived(user.profile.display_name);
	const storedBio = $derived(user.profile.bio);
	let username = $derived(storedUsername);
	let displayName = $derived(storedName);
	let bio = $derived(storedBio);
	let password = $state('');
	let region = $state<HTMLElement>();

	async function save() {
		const saved = await updateUser(user.id, { username, display_name: displayName, bio });
		session.update(saved.profile);
		onchange(saved);
	}

	async function removePicture() {
		await deleteUserPicture(user.id);
		const profile = { ...user.profile, picture_url: '' };
		session.update(profile);
		onchange({ ...user, profile });
		await restoreFocus([], region);
	}

	async function liftBlock() {
		await liftLoginBlock(user.id);
		onchange({ ...user, login_blocked_until: undefined });
		await restoreFocus([], region);
	}

	async function resetPassword() {
		onchange(await updateUser(user.id, { password }));
		password = '';
	}
</script>

<div bind:this={region} tabindex="-1" role="group" aria-label="Account of {storedUsername}">
	<Stack as="article">
		<Heading level={2}>{storedName}</Heading>
		{#if user.admin || user.disabled}
			<Cluster>
				{#if user.admin}<Badge>Admin</Badge>{/if}
				{#if user.disabled}<Badge>Disabled</Badge>{/if}
			</Cluster>
		{/if}
		<p>
			<a href={resolve('/users/[username]', { username: storedUsername })}>
				See the public profile
			</a>
		</p>
		<FactList>
			<Fact term="Username">{storedUsername}</Fact>
			{#if user.created_at}<Fact term="Created">{formatMoment(user.created_at)}</Fact>{/if}
			<Fact term="Reviews">{formatNumber(user.profile.review_count)}</Fact>
			<Fact term="Lists">{formatNumber(user.profile.list_count)}</Fact>
			{#if user.login_blocked_until}
				<Fact term="Sign-in blocked until">{formatMoment(user.login_blocked_until)}</Fact>
			{/if}
		</FactList>
		{#if user.login_blocked_until}
			<p>There were too many failed sign-ins.</p>
			<div>
				<ActionButton label="Lift the block of {storedUsername}" action={liftBlock}>
					Lift the block
				</ActionButton>
			</div>
		{/if}
		<Avatar
			src={user.profile.picture_url}
			alt="Profile picture of {storedName}"
			name={storedName}
		/>
		{#if user.profile.picture_url}
			<div>
				<ActionButton
					label="Remove the picture of {storedUsername}"
					question="Remove the picture of {storedUsername}? This cannot be undone."
					action={removePicture}
				>
					Remove picture
				</ActionButton>
			</div>
		{/if}
		<ActionForm
			label="Edit {storedUsername}"
			submitLabel="Save"
			action={save}
			doneMessage="User saved."
			fields={{ username: 'Username', display_name: 'Display name', bio: 'Bio' }}
		>
			<TextField
				label="Username"
				name="username"
				autocomplete="off"
				autocapitalize="none"
				spellcheck={false}
				required
				bind:value={username}
			/>
			<TextField
				label="Display name"
				name="display_name"
				autocomplete="off"
				required
				bind:value={displayName}
			/>
			<TextArea label="Bio" name="bio" bind:value={bio} />
		</ActionForm>
		{#if own}
			<p>
				This is your account. Change your password in <a href={resolve('/settings')}>Settings</a>.
			</p>
		{:else}
			<ActionForm
				label="Reset password of {storedUsername}"
				submitLabel="Reset password"
				action={resetPassword}
				question="Reset the password of {storedUsername}? This signs them out on every device."
				doneMessage="Password reset."
				fields={{ password: 'New password' }}
			>
				<TextField
					label="New password"
					name="password"
					type="password"
					autocomplete="new-password"
					required
					bind:value={password}
				/>
			</ActionForm>
			<div>
				{#if user.disabled}
					<ActionButton
						label="Enable {storedUsername}"
						action={async () => onchange(await updateUser(user.id, { disabled: false }))}
					>
						Enable
					</ActionButton>
				{:else}
					<ActionButton
						label="Disable {storedUsername}"
						question="Disable {storedUsername}? They are signed out and cannot sign in."
						action={async () => onchange(await updateUser(user.id, { disabled: true }))}
					>
						Disable
					</ActionButton>
				{/if}
			</div>
		{/if}
	</Stack>
</div>
