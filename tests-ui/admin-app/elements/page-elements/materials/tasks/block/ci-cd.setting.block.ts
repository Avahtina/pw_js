import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Switch } from '../../../../../../base/locators';

export class CiCdSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.CiCdSettings');
  }

  get container(): Block {
    return new Block(this.block, 'Настройки CI/CD');
  }

  get turnOnCheckbox(): Switch {
    return new Switch(this.block.locator('[data-testid*="switch"]'), 'Разрешить запуск CI/CD проверяющему');
  }
}
