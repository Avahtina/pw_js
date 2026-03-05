import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button } from '@ui/base/locators';

export class TournamentsModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesDeleteButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить")'), 'Да, удалить');
  }

  get deleteTournamentHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите удалить турнир?');
  }
}
