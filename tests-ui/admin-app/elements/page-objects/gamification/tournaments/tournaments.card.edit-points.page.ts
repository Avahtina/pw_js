import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Block, Button, Input } from '@ui/base/locators';
import { TournamentsEditPointsModal } from '@ui/admin-app/elements/page-elements/gamification/tournaments/modal/tournaments.edit-points.modal';

export class TournamentsCardEditPointsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TournamentsEditPointsModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TournamentsEditPointsModal(page);
  }

  get editTribePointsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Изменение tribe points в турнире');
  }

  get saveChangesButton(): Button {
    return new Button(this.page.getByTestId('Containers.TournamentEditPoints.Header.saveChangesButton'), 'Сохранить изменения');
  }

  tribeBlock(tribeName: string): Block {
    return new Block(this.page.locator('[class*="tribeContainer"]').filter({ hasText: tribeName }), `Трайб «${tribeName}»`);
  }

  tribeAddPointsField(tribeName: string): Input {
    return new Input(
      this.tribeBlock(tribeName).getLocator.locator('[data-testid*="AddPoints"]').locator('input'),
      `Трайб «${tribeName}»: Добавить баллы`,
    );
  }

  tribeRemovePointsField(tribeName: string): Input {
    return new Input(
      this.tribeBlock(tribeName).getLocator.locator('[data-testid*="RemovePoints"]').locator('input'),
      `Трайб «${tribeName}»: Убрать баллы`,
    );
  }

  tribeCommentField(tribeName: string): Input {
    return new Input(this.tribeBlock(tribeName).getLocator.locator('[data-testid*="Comment"]').locator('input'), `Трайб «${tribeName}»: Комментарий`);
  }
}
