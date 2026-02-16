import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Button, Input, Switch } from '../../../../../../base/locators';
import { SetAutoScaleDrawer } from '../drawer/set-auto-scale.drawer';

export class AutoReviewSettingBlock extends BasePage {
  setAutoScaleDrawer: SetAutoScaleDrawer;
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.setAutoScaleDrawer = new SetAutoScaleDrawer(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.AutomaticReview.container');
  }

  get container(): Block {
    return new Block(this.block, 'Автоматическая проверка');
  }

  get bonusPercentageField(): Input {
    return new Input(this.block.locator('[data-testid*="bonusPercentage"]').locator('input'), 'Процент за бонусную часть');
  }

  get firstMistakeCheckSwitch(): Switch {
    return new Switch(this.block.locator('[data-testid*="firstMistakeCheck"]'), 'Проверка до первой ошибки');
  }

  get setScaleForAutoCheckButton(): Button {
    return new Button(this.block.locator('button:has-text("Настроить веса за автопроверку")'), 'Настроить веса за автопроверку');
  }

  get errorsBlock(): Block {
    return new Block(this.block.locator('[data-testid*="autoErrors"]'), 'Ошибка в блоке «Автоматическая проверка»');
  }
}
