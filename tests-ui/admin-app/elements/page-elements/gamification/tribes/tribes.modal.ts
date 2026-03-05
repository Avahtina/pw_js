import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button } from '@ui/base/locators';

export class TribesModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesDeleteButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить tribe")'), 'Да, удалить tribe');
  }

  get deleteTribeHeaderBlock(): Block {
    return this.headerBlock(`Вы точно хотите удалить tribe?`);
  }
}
