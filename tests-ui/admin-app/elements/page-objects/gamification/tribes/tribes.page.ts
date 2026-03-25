import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Select } from '@ui/base/locators';
import { TribesSetModal } from '@ui/admin-app/elements/page-elements/gamification/tribes/tribes.set.modal';

export class TribesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  setModal: TribesSetModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.setModal = new TribesSetModal(page);
  }

  get tribesHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Трайбы');
  }

  get createTribeButton(): Button {
    return new Button(this.page.getByTestId('Pages.Gamification.Tribes.AddTribeButton'), 'Создать трайб');
  }

  get courseFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="Containers.Tribes.Search.CourseDropdown"]'), 'Курс');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="tribes"]'), 'Список tribes');
  }

  tribeItemBlock(title: string): Block {
    return new Block(
      this.listWrapperBlock.getLocator.locator(`[data-testid="Containers.Tribes.List.Tribe"]:has-text("${title}")`),
      `Трайб: ${title}`,
    );
  }

  tribeItemNameButton(title: string): Block {
    return new Block(this.tribeItemBlock(title).getLocator.locator(`[data-testid*="TribeNameLink"]`), `Трайб: ${title}: Название`);
  }

  tribeItemStageBlock(title: string): Block {
    return new Block(this.tribeItemBlock(title).getLocator.locator(`[data-testid*="StageName"]`), `Трайб: ${title}: Курс`);
  }

  tribeItemPointsBlock(title: string): Block {
    return new Block(this.tribeItemBlock(title).getLocator.locator(`[data-testid*="Points"]`), `Трайб: ${title}: Очки`);
  }

  tribeItemTournamentBlock(title: string): Block {
    return new Block(this.tribeItemBlock(title).getLocator.locator(`[data-testid*="Tournament"]`), `Трайб: ${title}: Tурнир`);
  }

  tribeItemTimeEndBlock(title: string): Block {
    return new Block(this.tribeItemBlock(title).getLocator.locator(`[data-testid*="TimeEnd"]`), `Трайб: ${title}: Дней до конца`);
  }

  tribeItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(this.tribeItemBlock(title).getLocator.locator('[data-testid*="ContextMenu"]'), `Меню действий у бейджа «${title}»`);
  }

  async openTribes(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/tribes`);
  }
}
