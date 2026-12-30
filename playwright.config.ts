import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4173';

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
		command: 'npm run build && npm run preview -- --port 4173 --strictPort',
		url,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000
	}
});
