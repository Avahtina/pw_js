import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Block, Button, Input, Select, Switch } from '@ui/base/locators';
import { TournamentsModal } from '@ui/admin-app/elements/page-elements/gamification/tournaments/modal/tournaments.modal';
import { SelectBadgeDrawer } from '@ui/admin-app/elements/page-elements/gamification/awards/drawer/select-badge.drawer';

export class TournamentsSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TournamentsModal;
  selectBadgeDrawer: SelectBadgeDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TournamentsModal(page);
    this.selectBadgeDrawer = new SelectBadgeDrawer(page);
  }

  get createTournamentHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Создание турнира');
  }

  get editTournamentHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Редактирование турнира');
  }

  get createTournamentButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать турнир")'), 'Создать турнир');
  }

  // Общая информация

  get tournamentNameField(): Input {
    return new Input(this.page.getByTestId('Containers.TournamentForm.Common.name').locator('input'), 'Название турнира');
  }

  get stageDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.TournamentForm.Common.course'), 'Параллель');
  }

  get startDateField(): Input {
    return new Input(this.page.getByTestId('Containers.TournamentForm.Common.startDate').locator('input'), 'Начало турнира');
  }

  get endDateField(): Input {
    return new Input(this.page.getByTestId('Containers.TournamentForm.Common.endDate').locator('input'), 'Окончание турнира');
  }

  get tribesDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.TournamentForm.Common.tribes'), 'Окончание турнира');
  }

  get rewardTribesSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.TournamentForm.Common.isRewards'), 'Наградить трайбы');
  }

  // Награда для трайба

  get tribePositionField(): Input {
    return new Input(this.page.getByTestId('Containers.TournamentForm.Common.Reward.place').locator('input'), 'Награда для трайба: Место');
  }

  get tribeIssueCoinsSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.TournamentForm.Common.Reward.isCoins').locator('input'), 'Награда для трайба: Выдать coins');
  }

  get tribeCoinsCountField(): Input {
    return new Input(this.page.getByTestId('Containers.TournamentForm.Common.Reward.coins').locator('input'), 'Награда для трайба: Количество coins');
  }

  get tribeIssueBadgeSwitch(): Switch {
    return new Switch(this.page.getByTestId('Containers.TournamentForm.Common.Reward.isBadge').locator('input'), 'Награда для трайба: Выдать badge');
  }

  get selectBadgeButton(): Button {
    return new Button(this.page.getByTestId('Containers.TournamentForm.Common.Reward.addBadge'), 'Награда для трайба: Выбрать badge');
  }

  get rewardMembersInTribeSwitch(): Switch {
    return new Switch(
      this.page.locator('[label="Наградить дополнительно участников в трайбе"]'),
      'Награда для трайба: Наградить дополнительно участников в трайбе',
    );
  }

  // Награда для участников трайба
}
