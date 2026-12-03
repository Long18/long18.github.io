import { defineConfig, devices } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  testDir: 'tests/e2e',
  // Hard limits so a hung browser or server fails fast instead of stalling a run.
  // CI renders WebGL in software: scroll-through alone takes ~4 min there and frames stall for seconds.
  globalTimeout: (process.env.CI ? 12 : 5) * 60_000,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'on-first-retry',
    actionTimeout: process.env.CI ? 15_000 : 5_000,
    navigationTimeout: 15_000,
    launchOptions: {
      timeout: 30_000,
      // Headless Chrome has no GPU here: software WebGL so the world canvas draws.
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env.CI
          ? {}
          : { channel: 'chrome' as const }),
      },
    },
  ],
  webServer: {
    command: 'pnpm exec vite preview --port 4174 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});