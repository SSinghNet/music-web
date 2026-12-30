import { afterEach, beforeEach, expect, test } from 'vitest';
import { focusClickedButton } from './clicked-button.ts';

beforeEach(() => {
	document.body.innerHTML = `
		<main tabindex="-1"><button id="opener"><span id="label">Open</span></button><p id="text">Text</p></main>
		<div role="menu" tabindex="-1" id="menu"></div>`;
	document.addEventListener('click', focusClickedButton, true);
});

afterEach(() => document.removeEventListener('click', focusClickedButton, true));

const byId = (id: string) => document.getElementById(id)!;

test('a clicked button gets focus in browsers that leave it on the page', () => {
	byId('label').click();
	expect(document.activeElement).toBe(byId('opener'));
});

test('a clicked button gets focus when the browser put it on what is around the button', () => {
	document.querySelector('main')!.focus();
	byId('opener').click();
	expect(document.activeElement).toBe(byId('opener'));
});

test('a click takes no focus from a menu that the button has opened', () => {
	byId('menu').focus();
	byId('opener').click();
	expect(document.activeElement).toBe(byId('menu'));
});

test('a click on something else moves no focus', () => {
	byId('text').click();
	expect(document.activeElement).toBe(document.body);
});
