import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class BadgesSetModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesOffAwardsButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, отключить")'), 'Да, отключить');
  }

  get offAwardsBadgeHeaderBlock(): Block {
    return this.headerBlock(`Вы уверены, что хотите отключить награды?`);
  }
}
