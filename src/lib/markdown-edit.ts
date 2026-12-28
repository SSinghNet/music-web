export type Edit = { from: number; to: number; insert: string; start: number; end: number };

export type Style = 'bold' | 'italic' | 'link' | 'quote' | 'list' | 'numbers';

const marks = { bold: '**', italic: '_' };
const linePrefix = /^(?:> |- |\d+\. )/;
const continued = /^(\s*)(?:([-*>])|(\d+)\.) (.*)$/;

export function applyStyle(text: string, start: number, end: number, style: Style): Edit {
	if (style === 'link') return link(text, start, end);
	if (style === 'bold' || style === 'italic') return wrap(text, start, end, marks[style]);
	return prefix(text, start, end, style);
}

export function continueLine(text: string, at: number): Edit | undefined {
	const from = lineStart(text, at);
	const line = continued.exec(text.slice(from, at));
	if (!line) return undefined;
	const [, indent, bullet, number, content] = line;
	if (!content.trim()) return { from, to: at, insert: '', start: from, end: from };
	const marker = bullet ?? `${Number(number) + 1}.`;
	const insert = `\n${indent}${marker} `;
	return { from: at, to: at, insert, start: at + insert.length, end: at + insert.length };
}

function wrap(text: string, start: number, end: number, mark: string): Edit {
	const [from, to] = [start - mark.length, end + mark.length];
	const chosen = text.slice(start, end);
	if (from >= 0 && text.slice(from, start) === mark && text.slice(end, to) === mark) {
		return { from, to, insert: chosen, start: from, end: from + chosen.length };
	}
	const inner = start + mark.length;
	const insert = mark + chosen + mark;
	return { from: start, to: end, insert, start: inner, end: inner + chosen.length };
}

function link(text: string, start: number, end: number): Edit {
	const chosen = text.slice(start, end);
	const isAddress = /^https?:\/\/\S+$/.test(chosen);
	const [name, address] = isAddress ? ['', chosen] : [chosen, 'https://'];
	const insert = `[${name}](${address})`;
	if (!name) return { from: start, to: end, insert, start: start + 1, end: start + 1 };
	const at = start + name.length + 3;
	return { from: start, to: end, insert, start: at, end: at + address.length };
}

function prefix(text: string, start: number, end: number, style: 'quote' | 'list' | 'numbers') {
	const from = lineStart(text, start);
	const next = text.indexOf('\n', end);
	const to = next === -1 ? text.length : next;
	const lines = text.slice(from, to).split('\n');
	const marker = (index: number) => ({ quote: '> ', list: '- ', numbers: `${index + 1}. ` })[style];
	const has = { quote: /^> /, list: /^- /, numbers: /^\d+\. / }[style];
	const remove = lines.every((line) => has.test(line));
	const insert = lines
		.map((line, index) => (remove ? '' : marker(index)) + line.replace(linePrefix, ''))
		.join('\n');
	const last = from + insert.length;
	return { from, to, insert, start: start === end ? last : from, end: last };
}

function lineStart(text: string, at: number): number {
	return text.lastIndexOf('\n', at - 1) + 1;
}
