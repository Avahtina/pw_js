import { Page } from '@playwright/test';

import { Block, Button } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement, TableElement } from 'base/elements/platform-elements';

export class CoursesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  table: TableElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.table = new TableElement(page);
  }

  get coursesHeader(): Block {
    return this.base.pageHeaderBlock('Курсы');
  }

  get createCourseButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать курс")'), 'Создать курс');
  }

  async openPlanCourses(): Promise<void> {
    await this.open(`${this.baseURL}/admin/planCourses`);
  }
}
