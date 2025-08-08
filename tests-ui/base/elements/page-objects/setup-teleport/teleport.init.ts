import { Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../base-page';

export class TeleportInit extends BasePage {
  context: BrowserContext;

  constructor(page: Page, context: BrowserContext) {
    super(page);
    this.context = context;
  }

  get currentContext(): BrowserContext {
    return this.context;
  }

  static async create(browser: Browser): Promise<TeleportInit> {
    const context = await browser.newContext();

    const page = await context.newPage();
    return new TeleportInit(page, context);
  }
}
