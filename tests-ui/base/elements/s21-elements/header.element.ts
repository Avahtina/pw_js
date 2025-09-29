import { Locator, Page } from '@playwright/test';

import { BasePage } from '../page-objects/base-page';
import { Block } from '../../locators';

export class HeaderElement extends BasePage {
  protected header: Locator;

  constructor(page: Page) {
    super(page);
    this.header = this.page.getByTestId('sticky-target');
  }

  get block(): Block {
    return new Block(this.header, 'Хедер страницы');
  }



}
