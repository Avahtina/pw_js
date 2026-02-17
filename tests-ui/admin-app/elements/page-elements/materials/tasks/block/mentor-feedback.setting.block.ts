import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Input } from '../../../../../../base/locators';

export class MentorFeedbackSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.MentorFeedback.container');
  }

  get firstFeedbackField(): Input {
    return new Input(this.block.locator('[data-testid*="firstMentorFeedback"]').locator('input'), 'Процент для прохождения 1-й проверки');
  }

  get secondFeedbackField(): Input {
    return new Input(this.block.locator('[data-testid*="secondMentorFeedback"]').locator('input'), 'Процент для прохождения 2-й проверки');
  }
}
