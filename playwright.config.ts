import { defineConfig } from '@playwright/test';
import { join } from 'node:path';

const previewPort = Number(process.env.PREVIEW_PORT || 4321);
const baseURL = `http://127.0.0.1:${previewPort}`;
const evidenceDir = process.env.REPORT_DIRECTORY || '.verification/e2e';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  expect: { timeout: 12000 },
  outputDir: join(evidenceDir, 'playwright-test-results'),
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: join(evidenceDir, 'playwright-report') }],
    ['json', { outputFile: join(evidenceDir, 'playwright.json') }],
  ],
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    browserName: 'chromium',
    headless: true,
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 1000 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    // Keep Astro in the foreground so Playwright owns its lifetime under Codex too.
    command: `npm run preview -- --port ${previewPort} --ignore-lock`,
    url: `${baseURL}/en/`,
    reuseExistingServer: process.env.REUSE_PREVIEW === '1',
    timeout: 30000,
  },
});
