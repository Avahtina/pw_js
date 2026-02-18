import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block } from '../../../../../base/locators';

export class TasksPreviewPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get publicGitProjectBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.TaskPreview.Git.cardRoot'), 'Публичный GIT-проект');
  }

  async openMaterialsTaskPreview(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/preview`);
  }
}
