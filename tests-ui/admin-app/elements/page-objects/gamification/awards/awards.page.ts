import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Select } from '@ui/base/locators';

export class AwardsPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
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
    return new Select(this.page.getByTestId('[data-testid*="SelectedCount"]'), 'Выбрано участников');
  }

  get footerRewardButton(): Button {
    return new Button(this.footerBlock.getLocator.locator('button').getByText('Наградить'), 'Наградить');
  }

  studentItemBlock(login: string): Block {
    return new Block(this.studentListBlock.getLocator.locator(`[class*="gridContainer"]:has-text("${login}")`), 'Фильтр «Трайб»');
  }

  studentItemLoginButton(login: string): Button {
    return new Button(this.studentItemBlock(login).getLocator.locator('[data-testid*="StudentItem.Login"]'), `Логин участника «${login}»`);
  }

  async openGamificationAwards(): Promise<void> {
    await this.open(`${this.baseURL}/admin/gamification/awards`);
  }
}
