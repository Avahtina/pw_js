import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Input, Switch } from '../../../../../../base/locators';

export class TasksBankDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get tasksBankHeaderBlock(): Block {
    return this.headerBlock('Загрузка заданий из банка');
  }

  get searchTaskFilterFiled(): Input {
    return new Input(this.drawer.locator('[data-testid*="SearchFieldInput"]').locator('input'), 'Поиск по названию');
  }

  get taskListBlock(): Block {
    return new Block(this.drawer.getByTestId('Containers.TasksBankDrawer.TaskList.container'), 'Список заданий');
  }

  taskListItemBlock(title: string): Block {
    return new Block(
      this.taskListBlock.getLocator.locator(`[data-testid="Containers.TasksBankDrawer.TaskList.TaskItem.container"]:has-text("${title}")`),
      `Задание «${title}»`,
    );
  }

  taskListItemCheckbox(title: string): Switch {
    return new Switch(this.taskListItemBlock(title).getLocator.getByRole('checkbox'), `Задание «${title}»: Переключатель`);
  }
}
