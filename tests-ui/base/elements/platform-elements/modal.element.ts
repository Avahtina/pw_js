import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block } from '../../locators';

export class ModalElement extends BasePage {
  protected modal: Locator;

  constructor(page: Page) {
    super(page);
    this.modal = this.page.locator('[role="dialog"]');
  }

  get block(): Block {
    return new Block(this.modal, 'Модальное окно');
  }

  headerBlock(header: string): Block {
    return new Block(this.modal.locator(`h3:text("${header}")`), `Заголовок ${header}`);
  }
}
