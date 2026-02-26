import { Page } from '@playwright/test';
import { Block, Button, Input, Table } from '@ui/base/locators';
import { ModalElement } from 'base/elements/platform-elements';

export class ShiftDaysModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get changeShiftDaysHeaderBlock(): Block {
    return this.headerBlock('Изменение дней продления дедлайна');
  }

  get doYouWantToChangeShiftDaysHeaderBlock(): Block {
    return this.headerBlock('Изменить дни продления дедлайна?');
  }

  get studentCountBlock(): Block {
    return new Block(this.modal.getByTestId('Containers.ShiftDays.DataDialog.CountBlock.value'), 'Количество участников');
  }

  get shiftDaysField(): Input {
    return new Input(this.modal.getByTestId('Containers.ShiftDays.DataDialog.ShiftDaysBlock.input').locator('input'), 'Количество дней');
  }

  get writeOffDaysTabButton(): Button {
    return new Button(this.modal.getByTestId('Containers.ShiftDays.DataDialog.Tabs.Minus'), 'Вкладка «Списать»');
  }

  get yesChangeButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, изменить")'), 'Да,изменить');
  }

  get acceptButton(): Button {
    return new Button(this.modal.locator('button:has-text("Применить")'), 'Применить');
  }

  studentRowBlock(login: string): Table {
    return new Table(this.modal.locator(`[data-testid*="Table.row"]:has-text("${login}")`), `Участник «${login}»`);
  }

  studentRowValuesBlock(login: string): Table {
    return new Table(this.studentRowBlock(login).getLocator.locator('[data-testid*="Cell"]'), `Значения участник «${login}»`);
  }
}
