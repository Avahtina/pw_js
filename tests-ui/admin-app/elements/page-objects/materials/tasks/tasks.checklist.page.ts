import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block } from '../../../../../base/locators';

export class TasksChecklistPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  addCheckListFromTaskHeaderBlock(taskTitle: string): Block {
    return this.base.pageHeaderBlock(`Чек-лист для ${taskTitle}`);
  }
}
