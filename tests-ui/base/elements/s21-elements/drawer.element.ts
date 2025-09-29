import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';

export class DrawerElement extends BasePage {
  protected drawer: Locator;

  constructor(page: Page) {
    super(page);
    this.drawer = this.page.getByTestId('drawer').last();
  }

}
