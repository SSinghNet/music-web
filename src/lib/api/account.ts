import type { Page } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';
import { removed } from './library.ts';

type Profile = Schemas['Profile'];
export type SignInSession = Schemas['Session'];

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

export async function getListenedCount(): Promise<number> {
	return (await read(client.GET('/v1/me'))).listened_count;
}

export async function listSessions(token: string, size?: number): Promise<Page<SignInSession>> {
	const found = await read(
		client.GET('/v1/me/sessions', { params: { query: { page_token: token, page_size: size } } })
	);
	return { items: found.sessions, next: found.next_page_token, total: found.total_size };
}

export function endSession(id: string): Promise<void> {
	return removed(read(client.DELETE('/v1/me/sessions/{id}', { params: { path: { id } } })));
}

export async function endOtherSessions(): Promise<number> {
	return (await read(client.POST('/v1/me/sessions/end-others', { body: {} }))).ended_count;
}

function profileIn({ profile }: { profile?: Profile }): Profile {
	if (!profile) throw new Error('The answer is empty.');
	return profile;
}
