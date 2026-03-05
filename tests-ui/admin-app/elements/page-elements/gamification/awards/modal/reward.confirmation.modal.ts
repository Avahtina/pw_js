import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button } from '@ui/base/locators';

export class RewardConfirmationModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get confirmationHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите наградить участников?');
  }

  get yesRewardButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, наградить")'), 'Да, наградить');
  }

  get selectedNumberBlock(): Block {
    return new Block(this.modal.locator('[data-testid*="DialogConfirmGiving.SelectedNumber"]'), 'Количество участников к награждению');
  }

  get transactionBlock(): Block {
    return new Block(this.modal.locator('[data-testid*="DialogConfirmGiving.TransactionValue"]'), 'Количество coins');
  }

  get selectedBadgeBlock(): Block {
    return new Block(this.modal.locator('[class*="containerBadge"]').locator('h5'), 'Выбранный badge');
  }
}
