import { expect, it } from 'vitest';
import { countryName } from './country.ts';

it.each([
	['US', 'United States'],
	['IS', 'Iceland'],
	['XW', 'XW'],
	['not a code', 'not a code'],
	['', '']
])('names the country %s', (code, name) => {
	expect(countryName(code)).toBe(name);
});
