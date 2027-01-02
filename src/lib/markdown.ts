import createSanitizer from 'dompurify';
import { Marked } from 'marked';

const parser = new Marked({
	renderer: {
		heading({ tokens }) {
			return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>`;
		}
	}
});

const sanitizer = createSanitizer(window);
sanitizer.addHook('afterSanitizeAttributes', (node) => {
	if (node.tagName !== 'A') return;
	if (node.hasAttribute('href')) node.setAttribute('target', '_blank');
	node.setAttribute('rel', 'nofollow noopener noreferrer');
});

const mostMarkers = 1_000;
const mostCells = 3_000;
const mostListMarks = 3_000;
const mostElements = 30_000;
const deepNesting = /(?:(?:[-+*>]|\d{1,9}[.)])[ \t]+){50}/;

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

function cellsIn(block: string): number {
	const lines = block.split('\n');
	return lines.length * Math.max(...lines.map((line) => count(line, /\|/g)));
}

function isSlowToShow(markdown: string): boolean {
	const text = markdown.replace(/\r\n?/g, '\n');
	const cells = text.split(/\n *\n/).reduce((sum, block) => sum + cellsIn(block), 0);
	const tags = count(text, /<[a-z/]/gi);
	return (
		count(text, /[*_~]/g) > mostMarkers ||
		cells > mostCells ||
		count(text, /(?:[-+*]|\d[.)])\s/g) > mostListMarks ||
		tags * (tags + count(text, /\n/g)) > mostElements ||
		deepNesting.test(text)
	);
}

function asWritten(markdown: string): string {
	const text = markdown.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
	return `<p>${text.replace(/\r\n|\r|\n/g, '<br>$&')}</p>`;
}

function parsed(markdown: string): string {
	if (isSlowToShow(markdown)) return asWritten(markdown);
	try {
		return parser.parse(markdown, { async: false });
	} catch {
		return asWritten(markdown);
	}
}

export function safeHtml(markdown: string): string {
	return sanitizer.sanitize(parsed(markdown), {
		ALLOWED_TAGS: [
			...['p', 'br', 'hr', 'strong', 'em', 'del', 'blockquote', 'code', 'pre'],
			...['ul', 'ol', 'li', 'a']
		],
		ALLOWED_ATTR: ['href', 'start'],
		ALLOWED_URI_REGEXP: /^https?:\/\//i,
		ALLOW_ARIA_ATTR: false,
		ALLOW_DATA_ATTR: false
	});
}

export function plainText(markdown: string): string {
	const spaced = safeHtml(markdown).replace(/<(br|hr|\/(p|li|blockquote|pre))\b[^>]*>/g, '$& ');
	const { body } = new DOMParser().parseFromString(spaced, 'text/html');
	return (body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function hasLongWord(html: string): boolean {
	const words = html.replace(/<[^>]*>/g, '').split(/[ \t\r\n\u2e80-\uffff]/);
	return words.some((word) => word.length > 1_000);
}
