import { Page } from '@playwright/test';

import { Block, Select } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement, TableElement } from 'base/elements/platform-elements';
import { DeadlinesManagementModal } from '../../../page-elements/edu-activities/deadlines-management/modal/deadlines-management.modal';

export class DeadlinesManagementPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  table: TableElement;
  modal: DeadlinesManagementModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.table = new TableElement(page);
    this.modal = new DeadlinesManagementModal(page);
  }

  get deadlinesManagementHeader(): Block {
    return this.base.pageHeaderBlock('Управление дедлайнами');
  }

  get entityTypeFilterSelect(): Select {
    return new Select(this.page.getByTestId('DeadlineManagement.DeadlineManagementFilter.entityTypeFilter'), 'Фильтры - Тип');
  }

  async openDeadlinesManagement(): Promise<void> {
    await this.open(`${this.baseURL}/admin/deadlines-management`);
  }
}
