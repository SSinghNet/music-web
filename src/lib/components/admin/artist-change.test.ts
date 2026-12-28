import { expect, it } from 'vitest';
import type { Artist } from '#lib/api/catalog.ts';
import { artistChange, artistDraft } from './artist-change.ts';

const artist = { name: 'Ann', sort_name: 'Ann' } as Artist;

it('sends only what changed, so lookups still update the rest', () => {
	const draft = artistDraft(artist);
	expect(artistChange(artist, draft)).toEqual({});
	expect(artistChange(artist, { ...draft, sortName: '' })).toEqual({ sort_name: '' });
	const bio = { text: 'A singer.', source_url: '', license: 'CC BY 4.0' };
	expect(artistChange(artist, { ...draft, bio })).toEqual({ bio });
});
