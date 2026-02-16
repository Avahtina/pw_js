import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Button, Input, Select } from '../../../../../../base/locators';

export class PointsCalcSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.PointsCalculation.container');
  }

  get addButton(): Button {
    return new Button(this.block.locator('button:has-text("Добавить")'), 'Добавить');
  }

  get totalPercentageBlock(): Block {
    return new Block(this.block.locator('[data-testid*="TotalPercentage.percent"]'), 'Суммарный процент навыков');
  }

  get pointTaskField(): Input {
    return new Input(this.block.locator('[data-testid*="pointTask"]').locator('input'), 'XP за задание');
  }

  get percentOfCompletedField(): Input {
    return new Input(this.block.locator('[data-testid*="percentageOfCompletion"]').locator('input'), 'Порог прохождения задания');
  }

  get errorBlock(): Block {
    return new Block(this.block.locator('[data-testid*="error"]'), 'Ошибка в блоке «Расчет оценки за задание»');
  }

  skillsDropdown(position: number): Select {
    return new Select(this.block.locator('[data-testid*="skillsCombobox"]').nth(position - 1), 'Развиваемые навыки');
  }

  skillsField(position: number): Input {
    return new Input(
      this.block
        .locator('[data-testid*="skillsField"]')
        .locator('input')
        .nth(position - 1),
      'Процент развиваемого навыка',
    );
  }
}
