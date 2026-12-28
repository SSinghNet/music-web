import { expect, it } from 'vitest';
import { siteName } from './site-name.ts';

it.each([
	['allmusic', 'https://www.allmusic.com/album/1', 'AllMusic'],
	['bandcamp', 'https://someone.bandcamp.com/album/1', 'Bandcamp'],
	['official homepage', 'https://www.example.com/', 'Official site'],
	['other', 'https://www.example.com/a', 'example.com'],
	['other', 'javascript:alert(1)', 'javascript:alert(1)']
])('names a link of type %s to %s', (type, url, name) => {
	expect(siteName({ type, url })).toBe(name);
});
