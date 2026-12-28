import '@testing-library/jest-dom/vitest';

window.ResizeObserver = class {
	observe() {}
	unobserve() {}
	disconnect() {}
};
