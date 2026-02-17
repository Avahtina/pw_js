import { Page } from '@playwright/test';

import { Block, Button } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { CiCdSettingBlock } from '../../../page-elements/materials/tasks/block/ci-cd.setting.block';
import { P2pReviewSettingBlock } from '../../../page-elements/materials/tasks/block/p2p-review.setting.block';
import { PointsCalcSettingBlock } from '../../../page-elements/materials/tasks/block/points-calc.setting.block';
import { CodeReviewSettingBlock } from '../../../page-elements/materials/tasks/block/code-review.setting.block';
import { AutoReviewSettingBlock } from '../../../page-elements/materials/tasks/block/auto-review.setting.block';
import { ReviewSequenceSettingBlock } from '../../../page-elements/materials/tasks/block/review-sequence.setting.block';
import { MentorFeedbackSettingBlock } from '../../../page-elements/materials/tasks/block/mentor-feedback.setting.block';
import { GroupProjectsSkillsSettingBlock } from '../../../page-elements/materials/tasks/block/group-projects-skills.setting.block';

export class TasksSettingsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  ciCdBlock: CiCdSettingBlock;
  p2pReviewBlock: P2pReviewSettingBlock;
  autoReviewBlock: AutoReviewSettingBlock;
  pointsCalcBlock: PointsCalcSettingBlock;
  codeReviewBlock: CodeReviewSettingBlock;
  reviewSequenceBlock: ReviewSequenceSettingBlock;
  mentorFeedbackBlock: MentorFeedbackSettingBlock;
  groupProjectsSkillsBlock: GroupProjectsSkillsSettingBlock;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.ciCdBlock = new CiCdSettingBlock(page);
    this.p2pReviewBlock = new P2pReviewSettingBlock(page);
    this.autoReviewBlock = new AutoReviewSettingBlock(page);
    this.pointsCalcBlock = new PointsCalcSettingBlock(page);
    this.codeReviewBlock = new CodeReviewSettingBlock(page);
    this.reviewSequenceBlock = new ReviewSequenceSettingBlock(page);
    this.mentorFeedbackBlock = new MentorFeedbackSettingBlock(page);
    this.groupProjectsSkillsBlock = new GroupProjectsSkillsSettingBlock(page);
  }

  get saveButton(): Button {
    return new Button(this.page.getByTestId('Containers.Task.HeaderButtons.saveButton'), 'Сохранить');
  }

  get settingsTabButton(): Button {
    return new Button(this.page.locator(`[role="tab"]:has-text("Настройки")`), 'Вкладка «Настройки»');
  }

  get settingsTabVerifyErrorButton(): Block {
    return new Block(this.settingsTabButton.getLocator.locator(`#uiKit-errorCircleIcon`), 'Проблема консистентности данных во вкладке «Настройки»');
  }

  async openMaterialsTaskSettings(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/settings`);
  }
}
