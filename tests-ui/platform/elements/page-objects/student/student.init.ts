import { APIRequestContext, Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../../../../base/elements/page-objects/base-page';
import { createNewAPIContext } from '../../../../../utils/context/default.context';

export class StudentInit extends BasePage {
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

  static async create(browser: Browser): Promise<StudentInit> {
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const requestContext = await createNewAPIContext();

    const page = await context.newPage();
    return new StudentInit(page, context, requestContext);
  }
}
