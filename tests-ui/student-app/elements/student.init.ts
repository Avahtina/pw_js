import { APIRequestContext, Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../../base/elements/page-objects/base-page';
import { createNewAPIContext } from '../../../utils/context/default.context';

export class StudentInit extends BasePage {
  browserContext: BrowserContext;
  apiContext: APIRequestContext;

  constructor(page: Page, context: BrowserContext, requestContext: APIRequestContext) {
    super(page);
    this.browserContext = context;
    this.apiContext = requestContext;
  }

  get currentContext(): BrowserContext {
    return this.browserContext;
  }

  static async create(browser: Browser): Promise<StudentInit> {
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const requestContext = await createNewAPIContext();

    const page = await context.newPage();
    return new StudentInit(page, context, requestContext.context);
  }
}
