import { Page } from '@playwright/test';
import { DrawerElement, TableElement } from 'base/elements/platform-elements';
import { Block } from '../../../../../../base/locators';

export class SetAutoScaleDrawer extends DrawerElement {
  table: TableElement;

  constructor(page: Page) {
    super(page);
    this.table = new TableElement(page);
  }

  get setAutoScaleHeaderBlock(): Block {
    return this.headerBlock('Настройка весов автоматической проверки');
  }
}
