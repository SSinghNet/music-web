import { expect, it } from 'vitest';
import { targetAfterSignIn } from './target.ts';

const origin = 'https://music.example.com';

it.each(['/settings', '/releases?sort=title&type=album', '/lists/1#items', '/search?q=//evil.com'])(
	'goes on to %s',
	(next) => expect(targetAfterSignIn(next, origin)).toBe(next)
);

it.each([
	null,
	'',
	'settings',
	'//evil.com',
	'///evil.com',
	'/\\evil.com',
	'\\\\evil.com',
	'/\t/evil.com',
	'/\n\\evil.com',
	'\u0020//evil.com',
	'/.//evil.com',
	'/a/..//evil.com',
	'/%2e//evil.com',
	'//',
	'https://evil.com',
	'https://music.example.com.evil.com/',
	'https:evil.com',
	'javascript:alert(1)',
	' javascript:alert(1)',
	'data:text/html,x',
	'/sign-in',
	'/sign-in/?next=/settings'
])('does not follow %j', (next) => expect(targetAfterSignIn(next, origin)).toBe('/new-music'));
