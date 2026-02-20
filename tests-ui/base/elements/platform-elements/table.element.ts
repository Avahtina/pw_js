import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button, Input, Switch, Table } from '../../locators';

export class TableElement extends BasePage {
  protected table: Locator;

  constructor(page: Page) {
    super(page);
    this.table = this.page.locator('table');
  }

  get skeletonBlock(): Block {
    return new Block(this.table.locator('[data-testid*="skeleton"]').first(), 'Скелетон');
  }

  rowBlock(rowTitle: string): Block {
    return new Block(this.table.locator(`tr:has-text("${rowTitle}")`), `Строка «${rowTitle}»`);
  }

  rowCellTextBoxField(rowTitle: string): Input {
    return new Input(this.rowBlock(rowTitle).getLocator.getByRole('textbox'), `Активная ячейка в строке «${rowTitle}»`);
  }

  rowCellInputField(rowTitle: string): Input {
    return new Input(this.rowBlock(rowTitle).getLocator.locator('input'), `Активная ячейка в строке «${rowTitle}»`);
  }

  rowCellCheckbox(rowTitle: string): Switch {
    return new Switch(this.rowBlock(rowTitle).getLocator.getByRole('checkbox'), `Чекбокс в строке «${rowTitle}»`);
  }

  rowValues(rowTitle: string): Table {
    return new Table(this.rowBlock(rowTitle).getLocator.locator('td'), `Значения записи «${rowTitle}»`);
  }

  rowDeleteIconButton(rowTitle: string): Button {
    return new Button(this.rowBlock(rowTitle).getLocator.locator('[class*="deleteIcon"]'), `Удалить «${rowTitle}»`);
  }

  rowEditIconButton(rowTitle: string): Button {
    return new Button(this.rowBlock(rowTitle).getLocator.locator('[data-testid*="editButton"]'), `Отредактировать «${rowTitle}»`);
  }

  rowCellBlock(rowTitle: string, cellTitle: string): Block {
    return new Block(this.rowBlock(rowTitle).getLocator.locator(`td:has-text("${cellTitle}")`), `Ячейка «${cellTitle}» в строке «${rowTitle}»`);
  }

  rowCellButton(rowTitle: string, cellTitle: string): Button {
    return new Button(this.rowCellBlock(rowTitle, cellTitle).getLocator.locator('button'), `Ячейка «${cellTitle}» в строке «${rowTitle}»`);
  }
}
