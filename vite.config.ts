import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig } from 'vitest/config';

const proxy = { '/v1': process.env.API_PROXY ?? 'http://localhost:8082' };

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: 'index.html' })
		}),
		svelteTesting({ resolveBrowser: false })
	],
	resolve: process.env.VITEST ? { conditions: ['browser'] } : {},
	server: { proxy },
	preview: { proxy },
	test: {
		environment: 'jsdom',
		include: ['src/**/*.test.ts'],
		setupFiles: ['./vitest.setup.ts']
	}
});
