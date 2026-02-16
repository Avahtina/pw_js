import { Page } from '@playwright/test';
import { DrawerElement, TableElement } from 'base/elements/platform-elements';
import { Block } from '../../../../../../base/locators';

export class SetP2pScaleDrawer extends DrawerElement {
  table: TableElement;

  constructor(page: Page) {
    super(page);
    this.table = new TableElement(page);
  }

  get setP2pScaleHeaderBlock(): Block {
    return this.headerBlock('Настройка весов Р2Р-проверки');
  }
}
