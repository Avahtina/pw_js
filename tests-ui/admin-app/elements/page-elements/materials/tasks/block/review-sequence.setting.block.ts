import { Locator, Page } from '@playwright/test';
import { BasePage } from '../../../../../../base/elements/page-objects/base-page';
import { Block, Input, Select, Switch } from '../../../../../../base/locators';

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

  get mentorFeedback1Field(): Input {
    return new Input(this.block.locator('[data-testid*="percentField.MENTOR_FEEDBACK_1"]').locator('input'), 'Обратная связь наставника 1');
  }

  get mentorFeedback2Field(): Input {
    return new Input(this.block.locator('[data-testid*="percentField.MENTOR_FEEDBACK_2"]').locator('input'), 'Обратная связь наставника 2');
  }

  get studentByStudentField(): Input {
    return new Input(this.block.locator('[data-testid*="percentField.STUDENT_BY_STUDENT"]').locator('input'), 'Peer-to-peer');
  }

  get errorBlock(): Block {
    return new Block(this.block.locator('[data-testid*="error"]'), 'Ошибка в блоке «Расчет оценки за задание»');
  }
}
