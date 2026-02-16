import type { PlaywrightTestConfig } from '@playwright/test';
import * as process from 'process';
import ENV from '../utils/ENV';

const testURL = ENV.PLATFORM_URL;

const argsConfig = {
  local: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-setuid-sandbox',
    '--start-fullscreen',
    '--disable-site-isolation-trials',
    '--ignore-certificate-errors',
  ],
  ci: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-setuid-sandbox', '--start-maximized'],
};

function generateLocalTestConfig(): PlaywrightTestConfig {
  return {
    use: {
      viewport: { width: 1600, height: 900 },
      channel: 'chromium',
      userAgent: 'SH21-QA-ENGINEER',
      headless: true,
      ignoreHTTPSErrors: true,
      locale: 'ru',
      launchOptions: { args: argsConfig.local },
      baseURL: testURL,
      screenshot: 'only-on-failure',
      trace: 'retain-on-failure',
      actionTimeout: 10_000,
    },
    retries: 0,
  };
}

function generateCITestConfig(): PlaywrightTestConfig {
  return {
    use: {
      viewport: { width: 1920, height: 1080 },
      channel: 'chromium',
      userAgent: 'SH21-QA-ENGINEER',
      headless: true,
      ignoreHTTPSErrors: true,
      locale: 'ru',
      launchOptions: { args: argsConfig.local },
      baseURL: testURL,
      screenshot: 'only-on-failure',
      trace: { mode: 'on-first-retry', snapshots: true, screenshots: false, sources: true, attachments: true },
      actionTimeout: 8_000,
    },
    retries: 1,
  };
}

const testConfig = process.env.CI ? generateCITestConfig() : generateLocalTestConfig();

const config: PlaywrightTestConfig = {
  ...testConfig,
  projects: [
    {
      name: 'AuthApp',
      testDir: 'auth-app/specs',
    },
    {
      name: 'AdminApp',
      testDir: 'admin-app/specs',
      // dependencies: ['Preload-dictionaries'],
    },
    {
      name: 'Preload-dictionaries',
      testDir: '../utils/dictionary-cache',
      testMatch: ['dictionary-preload-cache.preload.ts'],
    },
    {
      name: 'firefox',
      testDir: process.env.NEW_TESTS ? 'no_tests' : 'tests/specs/',
      grep: RegExp('@CrossBrowser'),
      use: {
        channel: 'firefox',
        browserName: 'firefox',
      },
    },
    {
      name: 'webkit',
      testDir: process.env.NEW_TESTS ? 'no_tests' : 'tests/specs/',
      grep: RegExp('@CrossBrowser'),
      use: {
        channel: 'webkit',
        browserName: 'webkit',
      },
    },
  ],
  reporter: process.env.CI
    ? [
        ['junit', { outputFile: '../result/results-ui.xml' }],
        [
          'allure-playwright',
          {
            outputFolder: 'result/allure-results',
            environmentInfo: {
              PROJECT: 'SH21',
              ENV: process.env.ENV as string,
              OS: process.platform,
              TRACE_VIEWER_LINK: 'https://trace.playwright.dev/',
            },
          },
        ],
        ['list'],
      ]
    : [['html', { open: 'never' }], ['list']],
  testDir: '.',
  forbidOnly: !!process.env.CI,
  maxFailures: 200,
  expect: { timeout: 20_000 },
  timeout: 60_000,
  globalSetup: 'global-setup.ts',
};

export default config;
