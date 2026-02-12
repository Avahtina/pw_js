import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Input, Table } from '../../../../../../base/locators';

export class ScaleSettingDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get scaleSettingHeaderBlock(): Block {
    return this.headerBlock('Настройка весов курса');
  }

  get projectItemScaleTotalCountBlock(): Table {
    return new Table(this.projectItemScaleBlock('Суммарное значение').getLocator.locator('p'), `Суммарное значение`);
  }

  projectItemScaleBlock(title: string): Block {
    return new Block(this.drawer.locator(`[class*="MuiGrid-container"]:has-text("${title}")`), `Проект «${title}»`);
  }

  projectItemScaleField(projectTitle: string): Input {
    return new Input(this.projectItemScaleBlock(projectTitle).getLocator.locator('input'), `Вес проект «${projectTitle}»`);
  }
}
