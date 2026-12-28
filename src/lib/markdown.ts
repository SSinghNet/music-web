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
	if (node.tagName === 'A') node.setAttribute('rel', 'nofollow noopener noreferrer');
});

export function safeHtml(markdown: string): string {
	return sanitizer.sanitize(parser.parse(markdown, { async: false }), {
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
