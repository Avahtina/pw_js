import { Page } from '@playwright/test';
import { BasePage } from 'base/elements/page-objects/base-page';

import { BaseElement, TableElement } from 'base/elements/platform-elements';
import { Block, Button, Select, Switch } from '../../../../../base/locators';
import { ShiftDaysModal } from '../../../page-elements/edu-activities/shift-days/shift-days.modal';

export class ShiftDaysPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  table: TableElement;
  shiftDaysModal: ShiftDaysModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.table = new TableElement(page);
    this.shiftDaysModal = new ShiftDaysModal(page);
  }

  get deadlineShiftDaysHeader(): Block {
    return this.base.pageHeaderBlock('Дни продления дедлайна');
  }

  get footerBlock(): Block {
    return new Select(this.page.locator('[data-testid$="Footer.container"]'), 'Футер страницы');
  }

  get footerCountInfoBlock(): Block {
    return new Select(this.footerBlock.getLocator.locator('[data-testid*="countInfo"]').locator('span'), 'Выбрано участников');
  }

  get footerEditShiftDaysButton(): Button {
    return new Button(this.footerBlock.getLocator.locator('button:has-text("Редактировать дни")'), 'Редактировать дни');
  }

  get stageFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.ShiftDays.Filters.stageFilter'), 'Фильтры «Параллель»');
  }

  get stageGroupFilterSelect(): Select {
    return new Select(this.page.getByTestId('Containers.ShiftDays.Filters.stageGroupFilter'), 'Фильтры «Класс»');
  }

  get onlyCompletedFilterCheckbox(): Switch {
    return new Switch(
      this.page.getByTestId('Containers.ShiftDays.Filters.onlyCompletedFilter').getByRole('checkbox'),
      'Фильтры «Завершено обучение»',
    );
  }

  get onlyFreezingFilterCheckbox(): Switch {
    return new Switch(this.page.getByTestId('Containers.ShiftDays.Filters.onlyFreezingFilter').getByRole('checkbox'), 'Фильтры «Замороженные»');
  }

  get onlyExpellingFilterCheckbox(): Switch {
    return new Switch(this.page.getByTestId('Containers.ShiftDays.Filters.onlyExpellingFilter').getByRole('checkbox'), 'Фильтры «Отчисленные»');
  }

  get onlyInactiveFilterCheckbox(): Switch {
    return new Switch(this.page.getByTestId('Containers.ShiftDays.Filters.onlyInactiveFilter').getByRole('checkbox'), 'Фильтры «Ограниченные»');
  }

  get onlyBlockedFilterCheckbox(): Switch {
    return new Switch(this.page.getByTestId('Containers.ShiftDays.Filters.onlyBlockedFilter').getByRole('checkbox'), 'Фильтры «Заблокированные»');
  }

  async openShiftDays(): Promise<void> {
    await this.open(`${this.baseURL}/admin/shift-days`);
  }
}
