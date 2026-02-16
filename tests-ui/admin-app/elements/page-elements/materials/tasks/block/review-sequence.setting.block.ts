import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Select, Switch } from '../../../../../../base/locators';

export class ReviewSequenceSettingBlock extends BasePage {
  protected block: Locator;

  constructor(page: Page) {
    super(page);
    this.block = this.page.getByTestId('Containers.Task.TaskInformation.TaskSettings.ReviewsSequence.container');
  }

  get container(): Block {
    return new Block(this.block, 'Последовательность проверок');
  }

  get reviewsSequenceDropdown(): Select {
    return new Select(this.block.locator('[data-testid*="ReviewsSequence.dropdown"]'), 'Вид формулы финальной сборки');
  }

  get peerToPeerCheckbox(): Switch {
    return new Switch(this.block.locator('[data-testid*="STUDENT_BY_STUDENT"]'), 'Peer-to-peer');
  }

  get autoCheckCheckbox(): Switch {
    return new Switch(this.block.locator('[data-testid*="AUTO_CHECK"]'), 'Автоматическая проверка');
  }

  get codeReviewCheckbox(): Switch {
    return new Switch(this.block.locator('[data-testid*="CODE_REVIEW"]'), 'Код ревью');
  }
}
