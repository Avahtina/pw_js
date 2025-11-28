import { Browser, BrowserContext, Page } from '@playwright/test';
import { BasePage } from '../../../base/elements/page-objects/base-page';
import { ContextContainer, createNewAPIContext } from '../../../../utils/context/default.context';

export class AuthInit extends BasePage {
  context: BrowserContext;
  contextContainer: ContextContainer;

  constructor(page: Page, context: BrowserContext, contextContainer: ContextContainer) {
    super(page);
    this.context = context;
    this.contextContainer = contextContainer;
  }

  get currentContext(): BrowserContext {
    return this.context;
  }

  static async create(browser: Browser): Promise<AuthInit> {
    const context = await browser.newContext();
    const requestContext = await createNewAPIContext();

    const page = await context.newPage();
    return new AuthInit(page, context, requestContext);
  }
}
