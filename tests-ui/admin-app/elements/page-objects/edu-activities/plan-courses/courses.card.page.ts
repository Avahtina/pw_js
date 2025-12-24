import { Page } from '@playwright/test';

import { Block, MoreActions } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class CoursesCardPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get courseNameHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseName"]'), 'Наименование курса');
  }

  get courseTypeHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseType"]'), 'Формат курса');
  }

  get courseNoDeadlineTypeBlock(): Block {
    return new Block(this.page.locator('[value="NO_DEADLINE"]'), 'Без дедлайна');
  }

  get contextMenuActionButton(): MoreActions {
    return new MoreActions(this.page.getByTestId('Containers.GlobalCourse.Header.Buttons.contextMenu'), 'Контекстное меню курса');
  }

  get noProjectsHereYetStubBlock(): Block {
    return new Block(this.page.getByTestId('Components.Empty').getByText('Здесь пока нет проектов'), 'Формат курса');
  }

  get notPublishInfoIconBlock(): Block {
    return new Block(this.page.locator('[class*="notPublishInfoIcon"]'), 'Курс не опубликован');
  }
}
