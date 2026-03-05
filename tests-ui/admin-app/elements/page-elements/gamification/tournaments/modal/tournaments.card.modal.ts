import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button } from '@ui/base/locators';

export class TournamentsCardModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesCompleteButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, завершить")'), 'Да, завершить');
  }

  get endTournamentHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите завершить турнир?');
  }
}
