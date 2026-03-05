import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button } from '../../locators';

export class ModalElement extends BasePage {
  protected modal: Locator;

  constructor(page: Page) {
    super(page);
    this.modal = this.page.locator('[role="dialog"], [role="presentation"]').last();
  }

  get block(): Block {
    return new Block(this.modal, 'Модальное окно');
  }

  get yesSaveButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, сохранить")'), 'Да, сохранить');
  }

  get saveChangeHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите сохранить изменения?');
  }

  headerBlock(header: string): Block {
    return new Block(this.modal.locator(`h3:text("${header}")`), `Заголовок ${header}`);
  }

  textBlock(header: string): Block {
    return new Block(this.modal.locator(`p:text("${header}")`), `Текст ${header}`);
  }
}
