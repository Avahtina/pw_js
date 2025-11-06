import { Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button } from '../../locators';

export class BaseElement extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  h2HeaderBlock(text: string): Block {
    return new Block(this.page.locator(`h2:has-text("${text}")`), `Заголовок «${text}»`);
  }

  textLabel(text: string): Button {
    return new Button(this.page.getByText(text), `Текст: "${text}"`);
  }
}
