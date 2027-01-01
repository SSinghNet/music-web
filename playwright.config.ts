import { defineConfig, devices } from '@playwright/test';

const ownPort = process.env.E2E_PORT;
const port = ownPort || '4173';
const url = `http://localhost:${port}`;

export default defineConfig({
	testDir: 'e2e',
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	use: { timezoneId: 'UTC', baseURL: url, trace: 'on-first-retry' },
	projects: [
		{ name: 'chromium', use: devices['Desktop Chrome'] },
		{ name: 'webkit', use: devices['iPhone 15'], grep: /@safari/ }
	],
	webServer: {
		command: `npm run build && npm run preview -- --port ${port} --strictPort`,
		url,
		reuseExistingServer: !process.env.CI && !ownPort,
		timeout: 120_000
	}
});
