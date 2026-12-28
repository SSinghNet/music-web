import type { ArtistChange } from '#lib/api/admin-artists.ts';
import type { Artist, SourcedText } from '#lib/api/catalog.ts';

export type ArtistDraft = { name: string; sortName: string; bio: SourcedText };

export function artistDraft(artist: Artist): ArtistDraft {
	const { text = '', source_url = '', license = '' } = artist.bio ?? {};
	return { name: artist.name, sortName: artist.sort_name, bio: { text, source_url, license } };
}

export function artistChange(artist: Artist, draft: ArtistDraft): ArtistChange {
	const stored = artistDraft(artist);
	const bioChanged =
		draft.bio.text !== stored.bio.text ||
		draft.bio.source_url !== stored.bio.source_url ||
		draft.bio.license !== stored.bio.license;
	return {
		...(draft.name === stored.name ? {} : { name: draft.name }),
		...(draft.sortName === stored.sortName ? {} : { sort_name: draft.sortName }),
		...(bioChanged ? { bio: draft.bio } : {})
	};
}
