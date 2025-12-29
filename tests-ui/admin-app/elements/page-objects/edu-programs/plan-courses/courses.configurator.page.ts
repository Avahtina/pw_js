import { Page } from '@playwright/test';
import { Block } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

export class CoursesConfiguratorPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get configuratorNameHeaderBlock(): Block {
    return new Block(this.page.locator('[data-testid*="PageHeader.Title"]'), 'Наименование конструктора');
  }
}
