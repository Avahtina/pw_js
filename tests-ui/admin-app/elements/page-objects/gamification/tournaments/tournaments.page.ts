import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Select } from '@ui/base/locators';

export class TournamentsPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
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
    return new Select(this.page.getByRole('combobox').filter({ hasText: 'Выберите из списка' }), 'Фильтр «Параллель»');
  }

  tabButton(tabName = 'Предстоящие' || 'Текущие' || 'Завершенные'): Block {
    return new Block(this.page.getByRole('tab').filter({ hasText: tabName }), `Вкладка «${tabName}»`);
  }

  tournamentItemBlock(title: string): Block {
    return new Block(this.tournamentListBlock.getLocator.locator(`[class*="tournamentContainer"]:has-text("${title}")`), `Турнир «${title}»`);
  }

  tournamentItemNameBlock(title: string): Block {
    return new Block(this.tournamentItemBlock(title).getLocator.locator(`[data-testid*="Tournament.Name"]`), `Турнир «${title}»: Имя`);
  }

  tournamentItemStartTimeBlock(title: string): Block {
    return new Block(this.tournamentItemBlock(title).getLocator.locator(`[data-testid*="Tournament.StartTime"]`), `Турнир «${title}»: Начало`);
  }

  tournamentItemEndTimeBlock(title: string): Block {
    return new Block(this.tournamentItemBlock(title).getLocator.locator(`[data-testid*="Tournament.EndTime"]`), `Турнир «${title}»: Окончание`);
  }

  tournamentItemStageNameBlock(title: string): Block {
    return new Block(this.tournamentItemBlock(title).getLocator.locator(`[data-testid*="Tournament.StageName"]`), `Турнир «${title}»: Параллель`);
  }

  tournamentItemActionButton(title: string): MoreActions {
    return new MoreActions(this.tournamentItemBlock(title).getLocator.locator('button'), `Турнир «${title}»: Действия`);
  }

  async openGamificationTournaments(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/tournaments`);
  }
}
