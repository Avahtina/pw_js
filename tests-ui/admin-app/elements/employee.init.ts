import { Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../../base/elements/page-objects/base-page';
import { ContextContainer, createNewAPIContext } from '../../../utils/context/default.context';

export class EmployeeInit extends BasePage {
  browserContext: BrowserContext;
  apiContextContainer: ContextContainer;

  constructor(page: Page, browserContext: BrowserContext, apiContextContainer: ContextContainer) {
    super(page);
    this.browserContext = browserContext;
    this.apiContextContainer = apiContextContainer;
  }

  get currentContext(): BrowserContext {
    return this.browserContext;
  }

  static async create(browser: Browser): Promise<EmployeeInit> {
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const requestContext = await createNewAPIContext();

    const page = await context.newPage();
    return new EmployeeInit(page, context, requestContext);
  }
}
