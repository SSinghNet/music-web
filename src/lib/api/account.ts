import { client, read, type Schemas } from './client.ts';

type Profile = Schemas['Profile'];

export async function updateProfile(displayName: string, bio: string): Promise<Profile> {
	return profileIn(
		await read(client.PATCH('/v1/me', { body: { display_name: displayName, bio } }))
	);
}

export async function changePassword(current: string, replacement: string): Promise<void> {
	await read(
		client.POST('/v1/me/password', {
			body: { current_password: current, new_password: replacement }
		})
	);
}

export async function setPicture(uploadId: string): Promise<Profile> {
	return profileIn(await read(client.PUT('/v1/me/picture', { body: { upload_id: uploadId } })));
}

export async function deletePicture(): Promise<void> {
	await read(client.DELETE('/v1/me/picture'));
}

function profileIn({ profile }: { profile?: Profile }): Profile {
	if (!profile) throw new Error('The answer is empty.');
	return profile;
}
