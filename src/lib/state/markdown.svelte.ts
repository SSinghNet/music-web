type Markdown = typeof import('#lib/markdown.ts');

let code = $state.raw<Markdown>();
let failed = $state(false);
let asked = false;

export function markdown(needed: boolean) {
	if (needed && !asked) {
		asked = true;
		import('#lib/markdown.ts').then(
			(found) => (code = found),
			() => (failed = true)
		);
	}
	return { code, failed };
}
