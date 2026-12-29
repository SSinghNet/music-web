import { expect, it } from 'vitest';
import type { NewMusicMention, ReleaseSummary } from '#lib/api/catalog.ts';
import { knownRelease, rememberRelease } from './known-releases.ts';

const release = (id: string): ReleaseSummary => ({
	id,
	title: `Release ${id}`,
	artist_credits: [],
	type: 'RELEASE_TYPE_ALBUM',
	disambiguation: '',
	edition_note: '',
	cover_url: '',
	small_cover_url: '',
	tags: []
});
const mention: NewMusicMention = {
	id: 'mention-1',
	source: 'NPR',
	link: 'https://example.com',
	special_label: ''
};

it('knows what a card showed and nothing more', () => {
	expect(knownRelease('1')).toBeUndefined();
	rememberRelease(release('1'));
	expect(knownRelease('1')).toMatchObject({ title: 'Release 1', media: [], new_music: [] });
});

it('keeps a mention when another card shows the same release', () => {
	rememberRelease(release('1'), [mention]);
	rememberRelease({ ...release('1'), title: 'Newer' });
	expect(knownRelease('1')).toMatchObject({ title: 'Newer', new_music: [mention] });
});

it('forgets the oldest release first', () => {
	for (let n = 0; n < 300; n++) rememberRelease(release(`many ${n}`));
	expect(knownRelease('1')).toBeUndefined();
	expect(knownRelease('many 0')).toBeDefined();
});
