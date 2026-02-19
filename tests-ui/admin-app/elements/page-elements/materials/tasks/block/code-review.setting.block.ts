import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Input, Select } from '../../../../../../base/locators';

export class CodeReviewSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.CodeReview.container');
  }

  get container(): Block {
    return new Block(this.block, 'Код ревью');
  }

  get maxCodeReviewCountField(): Input {
    return new Input(this.block.locator('[data-testid*="maxCodeReviewCount"]').locator('input'), 'Количество требуемых проверок');
  }

  get reviewsDurationField(): Input {
    return new Input(this.block.locator('[data-testid*="reviewsDuration"]').locator('input'), 'Длительность проверок (в минутах)');
  }

  get codeReviewCostField(): Input {
    return new Input(this.block.locator('[data-testid*="codeReviewCost"]').locator('input'), 'Стоимость проверки (Code Review points)');
  }

  get roleDropdown(): Select {
    return new Select(this.block.locator('[data-testid*="roleDropdown"]'), 'Навыки за проверку код ревью: Роль');
  }

  get reviewPercentageField(): Input {
    return new Input(this.block.locator('[data-testid*="CodeReview.percentage"]').locator('input'), 'Навыки за проверку код ревью: Процент');
  }
}
