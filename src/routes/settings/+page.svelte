<script lang="ts">
	import { PasswordForm, PictureForm, ProfileForm } from '#lib/components/account/index.ts';
	import { PageTitle, SignedIn } from '#lib/components/shared/index.ts';
	import { Heading, Stack } from '#lib/components/ui/index.ts';
</script>

<Stack>
	<PageTitle title="Settings" />
	<SignedIn>
		{#snippet children(profile)}
			<section>
				<Heading level={2}>Profile</Heading>
				<ProfileForm {profile} />
			</section>
			<section>
				<Heading level={2}>Profile picture</Heading>
				<PictureForm {profile} />
			</section>
			<section>
				<Heading level={2}>Password</Heading>
				<PasswordForm />
			</section>
		{/snippet}
	</SignedIn>
</Stack>
