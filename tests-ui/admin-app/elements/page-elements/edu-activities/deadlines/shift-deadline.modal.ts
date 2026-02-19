import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Table } from '../../../../../base/locators';

export class ShiftDeadlineModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get shiftDeadlineHeaderBlock(): Block {
    return this.headerBlock('Перенос дедлайна');
  }

  get doYouWantToMoveDeadlineHeaderBlock(): Block {
    return this.headerBlock('Перенести дедлайн?');
  }

  get studentCountBlock(): Block {
    return new Block(this.modal.getByTestId('Containers.ShiftDeadline.Dialog.CountBlock.value'), 'Количество участников');
  }

  get shiftDaysCountBlock(): Block {
    return new Block(this.modal.getByTestId('Containers.ShiftDeadline.ConfirmDialog.CountBlock.count'), 'Спишем дней продления');
  }

  get newDeadlineDateField(): Input {
    return new Input(this.modal.getByTestId('Containers.ShiftDeadline.Dialog.DateTimeBlock.Date.input').locator('input'), 'Новый дедлайн (Дата)');
  }

  get newDeadlineTimeField(): Input {
    return new Input(this.modal.getByTestId('Containers.ShiftDeadline.Dialog.DateTimeBlock.Time.input').locator('input'), 'Новый дедлайн (Время)');
  }

  get shiftDaysField(): Input {
    return new Input(
      this.modal.getByTestId('Containers.ShiftDeadline.Dialog.ShiftDaysBlock.input').locator('input'),
      'Количество дней продления для списания',
    );
  }

  get yesShiftButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, перенести")'), 'Да, перенести');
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
