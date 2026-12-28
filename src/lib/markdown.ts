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

function parsed(markdown: string): string {
	try {
		return parser.parse(markdown, { async: false });
	} catch {
		return `<p>${markdown.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</p>`;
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
