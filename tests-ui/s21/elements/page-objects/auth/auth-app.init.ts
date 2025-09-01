import { APIRequestContext, Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../../../../base/elements/page-objects/base-page';
import { createNewAPIContext } from '../../../../../utils/context/default.context';

export class AuthAppInit extends BasePage {
  context: BrowserContext;
  requestContext: APIRequestContext;

  constructor(page: Page, context: BrowserContext, requestContext: APIRequestContext) {
    super(page);
    this.context = context;
    this.requestContext = requestContext;
  }

  get currentContext(): BrowserContext {
    return this.context;
  }

  static async create(browser: Browser): Promise<AuthAppInit> {
    const context = await browser.newContext();
    const requestContext = await createNewAPIContext();

    const page = await context.newPage();
    return new AuthAppInit(page, context, requestContext);
  }
}
