import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Table } from '../../../../../base/locators';
import { BadgesModal } from '../../../page-elemenst/gamification/badges/modal/badges.modal';

export class BadgesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: BadgesModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new BadgesModal(page);
  }

  get badgesHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Список badges');
  }

  get createBadgeButton(): Button {
    return new Button(this.page.getByTestId('Pages.Gamification.Badges.AddBadgeButton'), 'Создать badge');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="badges"]'), 'Список badges');
  }

  get issuedToUsersListWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="users"]'), 'Кому выдали');
  }

  get duplicateBadgeButton(): Button {
    return new Button(this.page.locator('li:has-text("Дублировать")'), 'Действие «Дублировать»');
  }

  get deleteBadgeButton(): Button {
    return new Button(this.page.locator('li:has-text("Удалить")'), 'Действие «Удалить»');
  }

  get issuedToBadgeButton(): Button {
    return new Button(this.page.locator('li:has-text("Кому выдали")'), 'Действие «Кому выдали»');
  }

  awardTypeSingle(title: string): Block {
    return new Block(
      this.singleAwardBlock(title).getLocator.locator('[data-testid="Containers.Badges.List.Badge.Awards.Award.List.Label"]'),
      'Тип награды',
    );
  }

  awardValueSingle(title: string): Block {
    return new Block(
      this.singleAwardBlock(title).getLocator.locator('[data-testid="Containers.Badges.List.Badge.Awards.Award.List.Value"]'),
      'Значение награды',
    );
  }

  singleAwardBlock(title: string): Block {
    return new Block(this.badgeItemBlock(title).getLocator.locator('[data-testid="Containers.Badges.List.Badge.Awards"]'), 'Блок награды без рангов');
  }

  badgeItemBlock(title: string): Block {
    return new Block(
      this.listWrapperBlock.getLocator.locator(`[data-testid="Containers.Badges.List.Badge"]:has-text("${title}")`),
      `Бейдж: ${title}`,
    );
  }

  issuedToUsersItemBlock(title: string): Block {
    return new Block(
      this.issuedToUsersListWrapperBlock.getLocator.locator(`[data-testid="Containers.Badge.Users.User"]:has-text("${title}")`),
      `Кому выдали: ${title}`,
    );
  }

  badgeItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(this.badgeItemBlock(title).getLocator.locator('[data-testid*="ContextMenu"]'), `Меню действий у бейджа «${title}»`);
  }

  badgeItemOpenAward(title: string): Button {
    return new Button(
      this.badgeItemBlock(title).getLocator.locator('[data-testid*="Containers.Badges.List.Badge.OpenAwardsButton"]'),
      `Открыть список наград у бейджа «${title}»`,
    );
  }

  badgeItemValuesBlock(title: string): Table {
    return new Table(
      this.badgeItemBlock(title).getLocator.locator('[data-test-id*="List.Badge"], [data-testid*="List.Badge"]'),
      `Значения бейджа «${title}»`,
    );
  }

  rankInListBlock(title: string): Block {
    return new Block(
      this.page.locator(
        `[data-testid="Containers.Badges.List.Badge.Awards"]:has([data-testid="Containers.Badges.List.Badge.Awards.RangName"]:text-is("${title}"))`,
      ),
      `Ранг в списке: ${title}`,
    );
  }

  awardTypeInList(title: string): Block {
    return new Block(
      this.rankInListBlock(title).getLocator.locator('[data-testid="Containers.Badges.List.Badge.Awards.Award.List.Label"]'),
      `Тип награды для ранга ${title}`,
    );
  }

  awardValueInList(title: string): Block {
    return new Block(
      this.rankInListBlock(title).getLocator.locator('[data-testid="Containers.Badges.List.Badge.Awards.Award.List.Value"]'),
      `Значение награды для ранга ${title}`,
    );
  }

  async openBadges(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/badges`);
  }
}
