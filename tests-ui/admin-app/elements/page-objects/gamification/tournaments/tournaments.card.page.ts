import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Button } from '@ui/base/locators';
import { TournamentsCardModal } from '@ui/admin-app/elements/page-elements/gamification/tournaments/modal/tournaments.card.modal';

export class TournamentsCardPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TournamentsCardModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TournamentsCardModal(page);
  }

  get endTournamentButton(): Button {
    return new Button(this.page.getByTestId('Containers.Tournament.Header.EndTournamentButton'), 'Завершить турнир');
  }

  get changeTribePointsButton(): Button {
    return new Button(this.page.getByTestId('Containers.Tournament.Header.ChangeTribePoints'), 'Изменить tribe points');
  }
}
