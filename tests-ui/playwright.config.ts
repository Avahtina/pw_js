import type { PlaywrightTestConfig } from '@playwright/test';
import * as process from 'process';
import ENV from '../utils/ENV';

const testURL = ENV.ADMIN_APP_URL;

const moonConfig = {
  chrome: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/chrome/playwright-1.50.0' },
  firefox: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/firefox/playwright-1.50.0' },
  webkit: { wsEndpoint: 'ws://moon.qa.internal.edu-sandbox.ru/playwright/webkit/playwright-1.50.0' },
};

const argsConfig = {
  local: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-setuid-sandbox', '--start-fullscreen'],
  ci: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-setuid-sandbox', '--start-maximized'],
};

function generateLocalTestConfig(): PlaywrightTestConfig {
  return {
    use: {
      viewport: { width: 1600, height: 900 },
      channel: 'chrome',
      userAgent: 'SBO-QA-ENGINEER',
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
      userAgent: 'SBO-QA-ENGINEER',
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
      name: 'Preload-dictionaries',
      testDir: '../utils/dictionary-cache',
      testMatch: ['dictionary-preload-cache.preload.ts'],
    },
    {
      name: 'ClientApp',
      testDir: 'specs/client-app',
      dependencies: ['Preload-dictionaries'],
    },
    {
      name: 'ManagerApp',
      testDir: 'specs/manager-app',
      dependencies: ['Preload-dictionaries'],
    },
    {
      name: 'AuthApp',
      testDir: 'specs/auth-app',
      dependencies: ['Preload-dictionaries'],
    },
    {
      name: 'PublicApp',
      testDir: 'specs/public-app',
      dependencies: ['Preload-dictionaries'],
    },
    {
      name: 'AdminApp',
      testDir: 'specs/admin-app',
      dependencies: ['Preload-dictionaries'],
    },
    /**
     * Для использования механизма обхода Teleport необходимо:
     *  1. Добавить в зависимость для конкретного проекта, и использование сформированного local storage
     *      dependencies: ['SetupTeleport'],
     *      use: { storageState: '../utils/teleport.local-storage.json' },
     *
     *  2. Раскомментировать SetupTeleport:
     *  {
     *    name: 'SetupTeleport',
     *    testDir: 'specs/setup-teleport',
     *    testMatch: /setup\.ts/,
     *    retries: 3,
     *  },
     */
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
              PROJECT: 'Edutoria',
              ENV: process.env.ENV as string,
              OS: process.platform,
              TRACE_VIEWER_LINK: 'https://trace.playwright.dev/',
            },
          },
        ],
        ['list'],
      ]
    : [['html', { open: 'never' }], ['list']],
  testDir: 'specs',
  forbidOnly: !!process.env.CI,
  maxFailures: 200,
  expect: { timeout: 20_000 },
  timeout: 60_000,
  globalSetup: 'global-setup.ts',
};

export default config;
