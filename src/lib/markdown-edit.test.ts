import { expect, it } from 'vitest';
import { applyStyle, continueLine, type Edit, type Style } from './markdown-edit.ts';

function parse(marked: string): [string, number, number] {
	const start = marked.indexOf('|');
	const end = marked.lastIndexOf('|');
	return [marked.replaceAll('|', ''), start, end === start ? start : end - 1];
}

function show(text: string, { from, to, insert, start, end }: Edit): string {
	const next = text.slice(0, from) + insert + text.slice(to);
	const chosen = start === end ? '|' : `|${next.slice(start, end)}|`;
	return next.slice(0, start) + chosen + next.slice(end);
}

it.each<[Style, string, string]>([
	['bold', 'a |loud| song', 'a **|loud|** song'],
	['bold', 'a **|loud|** song', 'a |loud| song'],
	['bold', '|', '**|**'],
	['italic', 'a |soft| song', 'a _|soft|_ song'],
	['link', 'see |this|', 'see [this](|https://|)'],
	['link', 'see |https://a.example|', 'see [|](https://a.example)'],
	['quote', 'one\nt|wo', 'one\n> two|'],
	['quote', '|> one|', '|one|'],
	['list', '|one\ntwo|', '|- one\n- two|'],
	['numbers', '|- one\n- two|', '|1. one\n2. two|'],
	['list', '|', '- |']
])('makes text %s: %j', (style, before, after) => {
	const [text, start, end] = parse(before);
	expect(show(text, applyStyle(text, start, end, style))).toBe(after);
});

it.each([
	['- one|', '- one\n- |'],
	['9. nine|', '9. nine\n10. |'],
	['> said|', '> said\n> |'],
	['- one\n- |', '- one\n|'],
	['plain|', undefined]
])('starts the next line after %j', (before, after) => {
	const [text, at] = parse(before);
	const edit = continueLine(text, at);
	expect(edit && show(text, edit)).toBe(after);
});
