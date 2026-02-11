import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class DeadlinesManagementModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get deleteDeadlineHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите удалить дедлайн?');
  }

  get yesDeleteDeadlineButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить дедлайн")'), 'Да, удалить дедлайн');
  }
}
