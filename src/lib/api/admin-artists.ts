import { present } from './admin.ts';
import type { Artist } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';

export type ArtistChange = Schemas['UpdateArtistBody'];
export type ArtistField = Schemas['ArtistField'];
export type ImageCredit = Schemas['ImageCredit'];
export type ArtistImage = { upload_id: string } | { url: string };

export async function updateArtist(id: string, change: ArtistChange): Promise<Artist> {
	const saved = await read(
		client.PATCH('/v1/admin/artists/{id}', { params: { path: { id } }, body: change })
	);
	return present(saved.artist);
}

export async function setArtistImage(
	id: string,
	image: ArtistImage,
	credit: ImageCredit
): Promise<Artist> {
	const saved = await read(
		client.PUT('/v1/admin/artists/{id}/image', {
			params: { path: { id } },
			body: { ...image, credit }
		})
	);
	return present(saved.artist);
}

export async function deleteArtistImage(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/artists/{id}/image', { params: { path: { id } } }));
}

export async function listArtistEdits(id: string): Promise<ArtistField[]> {
	const { fields } = await read(
		client.GET('/v1/admin/artists/{id}/edits', { params: { path: { id } } })
	);
	return fields;
}

export async function resetArtistFields(id: string, fields: ArtistField[]): Promise<Artist> {
	const saved = await read(
		client.POST('/v1/admin/artists/{id}/edits/reset', {
			params: { path: { id } },
			body: { fields }
		})
	);
	return present(saved.artist);
}
