import { Page } from '@playwright/test';
import { BasePage } from 'base/elements/page-objects/base-page';

import { BaseElement, TableElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select, Switch } from '../../../../../base/locators';
import { ShiftDeadlineModal } from '../../../page-elements/edu-activities/deadlines/shift-deadline.modal';

export class DeadlinesPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  table: TableElement;
  shiftDeadlineModal: ShiftDeadlineModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.table = new TableElement(page);
    this.shiftDeadlineModal = new ShiftDeadlineModal(page);
  }

  get deadlinesHeader(): Block {
    return this.base.pageHeaderBlock('Дедлайны');
  }

  get footerBlock(): Block {
    return new Select(this.page.getByTestId('Containers.LocalDeadlines.DeadlineList.Footer.container'), 'Футер страницы');
  }

  get selectAllCheckbox(): Switch {
    return new Switch(this.page.getByTestId('Containers.LocalDeadlines.DeadlineList.Table.Header.Row.Cell.selectAll'), 'Выбрать всех');
  }

  get footerCountInfoBlock(): Block {
    return new Select(
      this.footerBlock.getLocator.getByTestId('Containers.LocalDeadlines.DeadlineList.Footer.countInfo').locator('span'),
      'Выбрано участников',
    );
  }

  get footerShiftButton(): Button {
    return new Button(this.footerBlock.getLocator.locator('button:has-text("Перенести дедлайн")'), 'Перенести дедлайн');
  }

  get statusFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.LocalDeadlines.Filters.statusFilter'), 'Фильтры «Статус»');
  }

  get entityTypeFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.LocalDeadlines.Filters.entityTypeFilter'), 'Фильтры «Тип»');
  }

  get deadlineFromFilterField(): Input {
    return new Input(
      this.page.getByTestId('Containers.LocalDeadlines.Filters.deadlineFilter.DateFrom').locator('input'),
      'Фильтры «Дедлайн участника (от)»',
    );
  }

  get deadlineToFilterField(): Input {
    return new Input(
      this.page.getByTestId('Containers.LocalDeadlines.Filters.deadlineFilter.DateTo').locator('input'),
      'Фильтры «Дедлайн участника (до)»',
    );
  }

  get stageFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.LocalDeadlines.Filters.stageFilter'), 'Фильтры «Параллель»');
  }

  get stageGroupFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.LocalDeadlines.Filters.stageGroupFilter'), 'Фильтры «Класс»');
  }

  get defaultDateFromFilterField(): Input {
    return new Input(
      this.page.getByTestId('Containers.LocalDeadlines.Filters.defaultDateFilter.DateFrom').locator('input'),
      'Фильтры «Дедлайн по умолчанию (от)»',
    );
  }

  get defaultDateToFilterField(): Input {
    return new Input(
      this.page.getByTestId('Containers.LocalDeadlines.Filters.defaultDateFilter.DateTo').locator('input'),
      'Фильтры «Дедлайн по умолчанию (до)»',
    );
  }

  async openDeadlines(): Promise<void> {
    await this.open(`${this.baseURL}/admin/deadlines`);
  }
}
