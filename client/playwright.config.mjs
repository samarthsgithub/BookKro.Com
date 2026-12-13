// @ts-check
// Plain ESM (not .ts) so it also loads on Node < 20.6, which lacks the hook Playwright needs for TS in ESM packages.
import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests drive the real app in the locally installed Google Chrome (no browser download).
 * They need a running stack: see e2e/README.md. Point them elsewhere with E2E_BASE_URL.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5174',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1366, height: 860 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
