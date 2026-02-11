import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class CampusesModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get createCampusHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите создать кампус?');
  }

  get editCampusHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите сохранить изменения?');
  }

  get yesCreateButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, создать")'), 'Да, создать');
  }
}
