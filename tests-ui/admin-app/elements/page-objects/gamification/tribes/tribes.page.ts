import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions } from '@ui/base/locators';
import { TribesModal } from '@ui/admin-app/elements/page-elements/gamification/tribes/tribes.modal';

export class TribesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: TribesModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new TribesModal(page);
  }

  get tribesHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Трайбы');
  }

  get createTribeButton(): Button {
    return new Button(this.page.getByTestId('Pages.Gamification.Tribes.AddTribeButton'), 'Создать трайб');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="tribes"]'), 'Список tribes');
  }

  get deleteTribeButton(): Button {
    return new Button(this.page.locator('li:has-text("Удалить")'), 'Действие «Удалить»');
  }

  tribeItemBlock(title: string): Block {
    return new Block(
      this.listWrapperBlock.getLocator.locator(`[data-testid="Containers.Tribes.List.Tribe"]:has-text("${title}")`),
      `Трайб: ${title}`,
    );
  }

  tribeItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(this.tribeItemBlock(title).getLocator.locator('[data-testid*="ContextMenu"]'), `Меню действий у бейджа «${title}»`);
  }

  async openTribes(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/tribes`);
  }
}
