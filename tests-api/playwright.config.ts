import type { PlaywrightTestConfig } from '@playwright/test';
import * as process from 'process';

process.env.API_TESTS = 'true';
const config: PlaywrightTestConfig = {
  use: {
    trace: 'retain-on-failure',
    ignoreHTTPSErrors: true,
  },
  projects: [
    {
      name: 'Preload-dictionaries',
      testDir: '../utils/dictionary-cache',
      testMatch: ['dictionary-preload-cache.preload.ts'],
    },
    {
      name: 'Bff-tests',
      dependencies: ['Preload-dictionaries'],
      testDir: '../tests-api/specs/bff',
      testMatch: /.*\.api\.spec\.ts$/,
      fullyParallel: true,
    },
  ],
  reporter: process.env.CI
    ? [
        ['junit', { outputFile: '../result/results-api.xml' }],
        ['allure-playwright', { outputFolder: 'result/allure-results' }],
        ['testit-adapter-playwright'],
        ['list'],
        ['html', { open: 'never' }],
      ]
    : [['html', { open: 'never' }], ['list']],
  timeout: 90_000,
  retries: 0,
  forbidOnly: !!process.env.CI,
  maxFailures: 200,
  globalSetup: 'global-setup.ts',
};

export default config;
