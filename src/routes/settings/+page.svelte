<script lang="ts">
	import {
		PasswordForm,
		PictureForm,
		ProfileForm,
		Sessions
	} from '#lib/components/account/index.ts';
	import { PageTitle, SignedIn, TitleBar } from '#lib/components/shared/index.ts';
	import { ExportData } from '#lib/components/social/index.ts';
	import { ReadingPage, Section } from '#lib/components/ui/index.ts';
</script>

<ReadingPage>
	<TitleBar><PageTitle title="Settings" /></TitleBar>
	<SignedIn>
		{#snippet children(profile)}
			<Section title="Profile">
				<ProfileForm {profile} />
			</Section>
			<Section title="Profile picture">
				<PictureForm {profile} />
			</Section>
			<Section title="Password">
				<PasswordForm />
			</Section>
			<Section title="Sessions">
				<Sessions />
			</Section>
			<Section title="Your data">
				<ExportData />
			</Section>
		{/snippet}
	</SignedIn>
</ReadingPage>
