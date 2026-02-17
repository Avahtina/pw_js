import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class BadgesModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesDeleteButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить badge")'), 'Да, удалить badge');
  }

  get deleteBadgeHeaderBlock(): Block {
    return this.headerBlock(`Вы точно хотите удалить badge?`);
  }
}
