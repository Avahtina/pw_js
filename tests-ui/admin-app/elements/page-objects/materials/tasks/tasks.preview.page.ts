import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../base/locators';

export class TasksPreviewPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get gitProjectBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.TaskPreview.Git.cardRoot'), 'Публичный GIT-проект');
  }

  get gitProjectLinkBlock(): Block {
    return new Block(this.gitProjectBlock.getLocator.getByTestId('Containers.Task.TaskInformation.TaskPreview.Git.gitLink'), 'Ссылка на проект');
  }

  get gitProjectCopyButton(): Button {
    return new Button(this.gitProjectBlock.getLocator.getByText('Скопировать'), 'Скопировать');
  }

  get gitProjectOpenInGitLabButton(): Button {
    return new Button(this.gitProjectBlock.getLocator.getByText('Открыть в GitLab'), 'Открыть в GitLab');
  }

  get goToGitLabLinkButton(): Button {
    return new Button(this.page.locator('[href]:has-text("Перейти в GitLab")'), 'Перейти в GitLab');
  }

  get navigationBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.TaskPreview.Navigation'), 'Навигация по чек-листу');
  }

  get additionalMaterialsBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.TaskPreview.TaskContent.SupplementaryMaterials.cardRoot'), 'Задание');
  }

  get taskBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.TaskPreview.TaskContent.cardRoot'), 'Дополнительные материалы');
  }

  async openMaterialsTaskPreview(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/preview`);
  }
}
