import { Page } from '@playwright/test';

import { Block, Button } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement, TableElement } from 'base/elements/platform-elements';

export class CampusesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  table: TableElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.table = new TableElement(page);
  }

  get campusesHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Кампусы');
  }

  get addCampusButton(): Button {
    return new Button(this.page.locator('button:has-text("Добавить кампус")'), 'Добавить кампус');
  }

  async openCampuses(): Promise<void> {
    await this.open(`${this.baseURL}/admin/campuses`);
  }
}
