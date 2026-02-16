import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { CiCdSettingBlock } from '../../../page-elements/materials/tasks/block/ci-cd.setting.block';
import { PointsCalcSettingBlock } from '../../../page-elements/materials/tasks/block/points-calc.setting.block';
import { P2pReviewSettingBlock } from '../../../page-elements/materials/tasks/block/p2p-review.setting.block';
import { ReviewSequenceSettingBlock } from '../../../page-elements/materials/tasks/block/review-sequence.setting.block';
import { Block } from '../../../../../base/locators';

export class TasksSettingsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  ciCdBlock: CiCdSettingBlock;
  p2pReviewBlock: P2pReviewSettingBlock;
  pointsCalcBlock: PointsCalcSettingBlock;
  reviewSequenceBlock: ReviewSequenceSettingBlock;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.ciCdBlock = new CiCdSettingBlock(page);
    this.p2pReviewBlock = new P2pReviewSettingBlock(page);
    this.pointsCalcBlock = new PointsCalcSettingBlock(page);
    this.reviewSequenceBlock = new ReviewSequenceSettingBlock(page);
  }

  get settingsTabButton(): Block {
    return new Block(this.page.locator(`[role="tab"]:has-text("Настройки")`), 'Вкладка «Настройки»');
  }

  get settingsTabVerifyErrorButton(): Block {
    return new Block(this.settingsTabButton.getLocator.locator(`#uiKit-errorCircleIcon`), 'Проблема консистентности данных во вкладке «Настройки»');
  }

  async openMaterialsTaskSettings(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/settings`);
  }
}
