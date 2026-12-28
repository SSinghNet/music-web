export type Token = { name: string; value: string };
export type Kind =
	'color' | 'font' | 'length' | 'border' | 'border-style' | 'radius' | 'shadow' | 'mark' | 'other';

export function readTokens(): Token[] {
	const tokens = new Map<string, string>();
	for (const sheet of document.styleSheets) {
		for (const [name, value] of declared(rulesOf(sheet))) tokens.set(name, value);
	}
	return [...tokens].map(([name, value]) => ({ name, value }));
}

function rulesOf(sheet: CSSStyleSheet): CSSRuleList | undefined {
	try {
		return sheet.cssRules;
	} catch {
		return undefined;
	}
}

function declared(rules: CSSRuleList | undefined): [string, string][] {
	return [...(rules ?? [])].flatMap((rule): [string, string][] => {
		if (rule instanceof CSSImportRule) return declared(rule.styleSheet?.cssRules);
		if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) return [];
		if (!(rule instanceof CSSStyleRule)) {
			return rule instanceof CSSGroupingRule ? declared(rule.cssRules) : [];
		}
		if (rule.selectorText !== ':root') return [];
		return [...rule.style]
			.filter((name) => name.startsWith('--') && !name.startsWith('--lightningcss-'))
			.map((name) => [name, rule.style.getPropertyValue(name).trim()]);
	});
}

export function kindOf(name: string): Kind {
	if (/^--color-|-(background|text)$/.test(name)) return 'color';
	if (name.includes('font-family')) return 'font';
	if (name.endsWith('radius')) return 'radius';
	if (name.endsWith('border-style')) return 'border-style';
	if (/-(border|separator)$/.test(name)) return 'border';
	if (name.endsWith('shadow')) return 'shadow';
	if (/-mark(-|$)/.test(name)) return 'mark';
	if (/^--space-|-(width|height|size|padding|margin)$/.test(name)) return 'length';
	return 'other';
}

export function cssOf(changes: Record<string, string>): string {
	const lines = Object.entries(changes).map(([name, value]) => `\t${name}: ${value};`);
	return `:root {\n${lines.join('\n')}\n}\n`;
}
