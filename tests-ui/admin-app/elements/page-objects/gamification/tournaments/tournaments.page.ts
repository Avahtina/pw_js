import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Block, Button, MoreActions, Select } from '@ui/base/locators';
import { TournamentsModal } from '@ui/admin-app/elements/page-elements/gamification/tournaments/modal/tournaments.modal';

export class TournamentsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TournamentsModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TournamentsModal(page);
  }

  get tournamentsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Турниры');
  }

  get createTournamentButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать турнир")'), 'Создать турнир');
  }

  get tournamentListBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Tournaments.List'), 'Список турниров');
  }

  get stageFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.Tournaments.Filters.parallelFilter'), 'Фильтр «Параллель»');
  }

  tabButton(tabName = 'Предстоящие' || 'Текущие' || 'Завершенные'): Button {
    return new Button(this.page.getByRole('tab').filter({ hasText: tabName }), `Вкладка «${tabName}»`);
  }

  tournamentBlock(title: string): Block {
    return new Block(this.tournamentListBlock.getLocator.locator(`[class*="tournamentContainer"]:has-text("${title}")`), `Турнир «${title}»`);
  }

  tournamentNameButton(title: string): Button {
    return new Button(this.tournamentBlock(title).getLocator.locator(`[data-testid*="Tournament.Name"]`), `Турнир «${title}»: Имя`);
  }

  tournamentStartTimeBlock(title: string): Block {
    return new Block(this.tournamentBlock(title).getLocator.locator(`[data-testid*="Tournament.StartTime"]`), `Турнир «${title}»: Начало`);
  }

  tournamentEndTimeBlock(title: string): Block {
    return new Block(this.tournamentBlock(title).getLocator.locator(`[data-testid*="Tournament.EndTime"]`), `Турнир «${title}»: Окончание`);
  }

  tournamentStageNameBlock(title: string): Block {
    return new Block(this.tournamentBlock(title).getLocator.locator(`[data-testid*="Tournament.StageName"]`), `Турнир «${title}»: Параллель`);
  }

  tournamentActionButton(title: string): MoreActions {
    return new MoreActions(this.tournamentBlock(title).getLocator.locator('button'), `Турнир «${title}»: Действия`);
  }

  tournamentUploadLoginsButton(title: string): Button {
    return new Button(this.tournamentBlock(title).getLocator.locator('[aria-label="Выгрузить логины"]'), `Турнир «${title}»: Выгрузить логины`);
  }

  async openGamificationTournaments(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/tournaments`);
  }
}
