import { present, trimmed, type MusicBrainzReference } from './admin.ts';
import type { Release } from './catalog.ts';
import { client, read, type Schemas } from './client.ts';

export type Cover = Schemas['Cover'];
export type ReleaseTag = Schemas['ReleaseTag'];
export type ReleaseChange = Schemas['UpdateReleaseBody'];
export type MediumEdit = Schemas['MediumEdit'];
export type FieldDifference = Schemas['FieldDifference'];
export type CoverImage = { upload_id: string } | { url: string };

export async function updateRelease(id: string, change: ReleaseChange): Promise<Release> {
	const saved = await read(
		client.PATCH('/v1/admin/releases/{id}', { params: { path: { id } }, body: change })
	);
	return present(saved.release);
}

export async function deleteRelease(id: string): Promise<void> {
	await read(client.DELETE('/v1/admin/releases/{id}', { params: { path: { id } } }));
}

export async function rematchRelease(
	id: string,
	reference: MusicBrainzReference
): Promise<Release> {
	const moved = await read(
		client.POST('/v1/admin/releases/{id}/rematch', {
			params: { path: { id } },
			body: { musicbrainz: trimmed(reference) }
		})
	);
	return present(moved.release);
}

export async function getMetadataDiff(id: string): Promise<FieldDifference[]> {
	const found = await read(
		client.GET('/v1/admin/releases/{release_id}/metadata-diff', {
			params: { path: { release_id: id } }
		})
	);
	return found.differences;
}

export async function applyMetadataDiff(id: string, fields: string[]): Promise<Release> {
	const applied = await read(
		client.POST('/v1/admin/releases/{release_id}/metadata-diff/apply', {
			params: { path: { release_id: id } },
			body: { fields }
		})
	);
	return present(applied.release);
}

export async function addReleaseTag(id: string, name: string): Promise<ReleaseTag> {
	const added = await read(
		client.POST('/v1/admin/releases/{release_id}/tags', {
			params: { path: { release_id: id } },
			body: { name }
		})
	);
	return present(added.tag);
}

export async function removeReleaseTag(id: string, tagId: string): Promise<void> {
	await read(
		client.DELETE('/v1/admin/releases/{release_id}/tags/{tag_id}', {
			params: { path: { release_id: id, tag_id: tagId } }
		})
	);
}

export async function listCovers(id: string): Promise<Cover[]> {
	const found = await read(
		client.GET('/v1/admin/releases/{release_id}/covers', { params: { path: { release_id: id } } })
	);
	return found.covers;
}

export async function addCover(id: string, image: CoverImage, shown: boolean): Promise<Cover> {
	const added = await read(
		client.POST('/v1/admin/releases/{release_id}/covers', {
			params: { path: { release_id: id } },
			body: { ...image, shown }
		})
	);
	return present(added.cover);
}

export async function showCover(id: string, coverId: string): Promise<void> {
	await read(
		client.PUT('/v1/admin/releases/{release_id}/covers/{cover_id}/shown', {
			params: { path: { release_id: id, cover_id: coverId } },
			body: {}
		})
	);
}

export async function deleteCover(id: string, coverId: string): Promise<void> {
	await read(
		client.DELETE('/v1/admin/releases/{release_id}/covers/{cover_id}', {
			params: { path: { release_id: id, cover_id: coverId } }
		})
	);
}
