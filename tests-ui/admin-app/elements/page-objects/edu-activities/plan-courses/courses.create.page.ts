import { Page } from '@playwright/test';

import { Block } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class CoursesCreatePage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get newCourseHeader(): Block {
    return this.base.pageHeaderBlock('Новый курс');
  }
}
