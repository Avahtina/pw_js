import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Input, Select } from '../../../../../../base/locators';

export class GroupProjectsSkillsSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.GroupProjectsSkills.container');
  }

  get container(): Block {
    return new Block(this.block, 'Навыки в групповом проекте');
  }

  get roleDropdown(): Select {
    return new Select(this.block.getByRole('combobox'), 'Роль');
  }

  get leadPercentageField(): Input {
    return new Input(this.block.locator('[data-testid*="percentage"]').locator('input'), 'Процент лидерства');
  }

  get errorBlock(): Block {
    return new Block(this.block.locator('[data-testid*="error"]'), 'Ошибка в блоке «Навыки в групповом проекте»');
  }
}
