import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Block, Button, Select, Table } from '@ui/base/locators';
import { RewardModal } from '@ui/admin-app/elements/page-elements/gamification/awards/modal/reward.modal';
import { AwardListDrawer } from '@ui/admin-app/elements/page-elements/gamification/awards/drawer/award-list.drawer';

export class AwardsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  rewardModal: RewardModal;
  awardListDrawer: AwardListDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.rewardModal = new RewardModal(page);
    this.awardListDrawer = new AwardListDrawer(page);
  }

  get awardsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Награждение');
  }

  get rewardAccordingToListButton(): Button {
    return new Button(this.page.locator('button').getByText('Наградить по списку'), 'Наградить по списку');
  }

  get classFilterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Awards.Search.ClassDropdown'), 'Фильтр «Класс»');
  }

  get courseFilterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Awards.Search.CourseDropdown'), 'Фильтр «Курс»');
  }

  get tribeFilterDropdown(): Select {
    return new Select(this.page.getByTestId('Containers.Awards.Search.TribeDropdown'), 'Фильтр «Трайб»');
  }

  get studentListBlock(): Block {
    return new Select(this.page.getByTestId('Containers.Awards.List'), 'Список студентов');
  }

  get footerBlock(): Block {
    return new Select(this.page.getByTestId('Containers.Awards.List.Footer'), 'Футер страницы');
  }

  get footerStudentCounterBlock(): Block {
    return new Select(this.footerBlock.getLocator.locator('[data-testid*="SelectedCount"]'), 'Выбрано участников');
  }

  get footerRewardButton(): Button {
    return new Button(this.footerBlock.getLocator.locator('button').getByText('Наградить'), 'Наградить');
  }

  studentItemBlock(login: string): Block {
    return new Table(this.studentListBlock.getLocator.locator(`[class*="gridContainer"]:has-text("${login}")`), `Профиль «${login}»`);
  }

  studentItemLoginButton(login: string): Button {
    return new Button(this.studentItemBlock(login).getLocator.locator('[data-testid*="StudentItem.Login"]'), `Логин «${login}»`);
  }

  studentItemDateButton(login: string): Block {
    return new Block(this.studentItemBlock(login).getLocator.locator('[data-testid*="StudentItem.Date"]'), `Дата изменения «${login}»`);
  }

  studentItemGivingInfoButton(login: string): Block {
    return new Block(this.studentItemBlock(login).getLocator.locator('[data-testid*="StudentItem.GivingInfo"]'), `Последняя операция «${login}»`);
  }

  studentItemGiverLoginButton(login: string): Block {
    return new Block(this.studentItemBlock(login).getLocator.locator('[data-testid*="StudentItem.GiverLogin"]'), `Администратор «${login}»`);
  }

  async openGamificationAwards(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/awards`);
  }
}
