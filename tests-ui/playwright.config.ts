import type { PlaywrightTestConfig } from '@playwright/test';
import * as process from 'process';
import ENV from '../utils/ENV';

const testURL = ENV.ADMIN_APP_URL;

const moonConfig = {
  chrome: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/chrome/playwright-1.54.2' },
  firefox: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/firefox/playwright-1.54.2' },
  webkit: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/webkit/playwright-1.54.2' },
};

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
      channel: 'chrome',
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
      channel: 'chrome',
      userAgent: 'SH21-QA-ENGINEER',
      headless: !process.env.NEW_TESTS,
      connectOptions: moonConfig.chrome,
      ignoreHTTPSErrors: true,
      locale: 'ru',
      launchOptions: { args: argsConfig.ci },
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
      name: 'S21',
      testDir: 's21/specs',
    },
    {
      name: 'firefox',
      testDir: process.env.NEW_TESTS ? 'no_tests' : 'tests/specs/',
      grep: RegExp('@CrossBrowser'),
      use: {
        channel: 'firefox',
        browserName: 'firefox',
        connectOptions: process.env.CI && !process.env.NEW_TESTS ? moonConfig.firefox : undefined,
      },
    },
    {
      name: 'webkit',
      testDir: process.env.NEW_TESTS ? 'no_tests' : 'tests/specs/',
      grep: RegExp('@CrossBrowser'),
      use: {
        channel: 'webkit',
        browserName: 'webkit',
        connectOptions: process.env.CI && !process.env.NEW_TESTS ? moonConfig.webkit : undefined,
      },
    },
  ],
  reporter: process.env.CI
      ? [
        ['junit', { outputFile: 'results-ui.xml' }],
        ['testit-adapter-playwright'],
        [
          'allure-playwright',
          {
            outputFolder: '../public/allure-results',
            environmentInfo: {
              PROJECT: 'LMS SH21',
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
