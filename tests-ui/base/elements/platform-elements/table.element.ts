import { Locator, Page } from '@playwright/test';
import { BasePage } from '../page-objects/base-page';
import { Block, Button, Table } from '../../locators';

export class TableElement extends BasePage {
  protected table: Locator;

  constructor(page: Page) {
    super(page);
    this.table = this.page.locator('table');
  }

  rowBlock(title: string): Block {
    return new Block(this.table.locator(`tr:has-text("${title}")`), `Строка со значением «${title}»`);
  }

  rowCellBlock(title: string, cell: string): Block {
    return new Block(this.rowBlock(title).getLocator.locator(`td:has-text("${cell}")`), `Ячейка со значением «${title}»`);
  }

  rowValues(title: string): Table {
    return new Table(this.rowBlock(title).getLocator.locator('td'), `Значения записи «${title}»`);
  }

  rowDeleteIconButton(title: string): Button {
    return new Button(this.rowBlock(title).getLocator.locator('[class*="deleteIcon"]'), `Удалить «${title}»`);
  }
}
