import { Page, test } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(url: string): Promise<void> {
    await test.step(`Открыть страницу: ${url}`, async () => {
      await this.page.goto(url);
      await this.page.waitForLoadState('domcontentloaded');
    });
  }

  async reload(): Promise<void> {
    await test.step(`Перезагрузить страницу`, async () => {
      await this.page.reload();
    });
  }

  async clearCookies(): Promise<void> {
    await test.step(`Очистить Cookies страницы`, async () => {
      await this.page.context().clearCookies();
    });
  }

  async getClipboardText(): Promise<string> {
    return await test.step('Получить текст из буфера обмена', async () => await this.page.evaluate(() => navigator.clipboard.readText()));
  }
}
