import { Page } from '@playwright/test';
import { ModalElement } from '@ui/base/elements/platform-elements';
import { Block, Button } from '@ui/base/locators';

export class TournamentsEditPointsModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get yesChangeButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, изменить")'), 'Да, изменить');
  }

  get changeTribePointsHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите изменить tribe points трайбам?');
  }

  tribeBlock(tribeName: string): Block {
    return new Block(
      this.modal.getByTestId('Containers.TournamentEditPoints.DialogEditPoints.TribePointsList').filter({ hasText: tribeName }),
      `Трайб «${tribeName}»`,
    );
  }

  tribeDeltaBlock(tribeName: string): Block {
    return new Block(this.tribeBlock(tribeName).getLocator.locator('[data-testid*="Delta"]'), `Трайб «${tribeName}»: Дельта`);
  }
}
