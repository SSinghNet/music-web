type Keepable = { error?: Error };

const most = 100;
const kept = new Map<string, Keepable>();
let returning = false;

export function expectReturn(isReturn: boolean) {
	returning = isReturn;
}

export function forgetKept() {
	kept.clear();
}

export function isKept(value: Keepable) {
	return [...kept.values()].includes(value);
}

export function keep<T extends Keepable>(key: string, make: () => T): T {
	const before = returning ? (kept.get(key) as T | undefined) : undefined;
	const value = before && !before.error ? before : make();
	kept.delete(key);
	kept.set(key, value);
	if (kept.size > most) kept.delete([...kept.keys()][0]);
	return value;
}
