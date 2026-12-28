<script lang="ts">
	import {
		NarrowPage,
		PasswordForm,
		PictureForm,
		ProfileForm,
		Sessions
	} from '#lib/components/account/index.ts';
	import { resolve } from '$app/paths';
	import { Menu, MenuItem, MenuSeparator } from '#lib/components/ui/index.ts';
	import { succeed } from './fakes.ts';
	import * as data from './sample-data.ts';
	import Sample from './Sample.svelte';
	import State from './State.svelte';

	const folder = 'account';
</script>

<Sample
	{folder}
	name="AccountMenu"
	partsOnly="Signs out for real, so only its parts are here. Sign in to see it at the top of every page."
>
	<Menu label="Sample User">
		<MenuItem href={resolve('/listened')}>Listened</MenuItem>
		<MenuItem href={resolve('/settings')}>Settings</MenuItem>
		<MenuSeparator />
		<MenuItem onselect={() => {}}>Sign out</MenuItem>
	</Menu>
</Sample>

<Sample {folder} name="NarrowPage">
	<NarrowPage><p>{data.longText}</p></NarrowPage>
</Sample>

<Sample {folder} name="PasswordForm">
	<PasswordForm />
</Sample>

<Sample {folder} name="PictureForm">
	<State label="With a picture"><PictureForm profile={data.profile} /></State>
	<State label="Without a picture"><PictureForm profile={data.bareProfile} /></State>
</Sample>

<Sample {folder} name="ProfileForm">
	<State label="Filled in"><ProfileForm profile={data.profile} /></State>
	<State label="Empty"><ProfileForm profile={data.bareProfile} /></State>
</Sample>

<Sample {folder} name="Sessions">
	<Sessions signOut={succeed} />
</Sample>
