import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button } from '../../locators';

export class DrawerElement extends BasePage {
  protected drawer: Locator;

  constructor(page: Page) {
    super(page);
    this.drawer = this.page.getByRole('presentation');
  }

  get addButton(): Button {
    return new Button(this.drawer.locator('button:has-text("Добавить")'), 'Добавить');
  }

  headerBlock(text: string): Block {
    return new Block(this.drawer.locator('[class*="header"]').getByText(text), `Заголовок «${text}»`);
  }
}
