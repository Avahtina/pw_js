import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../base/locators';

export class TasksChecklistPreviewPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get aboutBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.ChecklistPreview.About.container'), 'About');
  }

  get createCheckListButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать чек-лист")'), 'Создать чек-лист');
  }

  get goToGitLabLinkButton(): Button {
    return new Button(this.page.locator('[href]:has-text("Перейти в GitLab")'), 'Перейти в GitLab');
  }

  get aboutIntroductionBlock(): Block {
    return new Block(this.aboutBlock.getLocator.locator('[data-testid*="introduction"]'), 'About: Introduction');
  }

  get aboutGuidelinesBlock(): Block {
    return new Block(this.aboutBlock.getLocator.locator('[data-testid*="guidelines"]'), 'About: Guidelines');
  }

  get feedbackBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.ChecklistPreview.Feedback.container'), 'Feedback');
  }

  get sectionBlock(): Block {
    return new Block(this.page.getByTestId('Containers.Task.TaskInformation.ChecklistPreview.Section.container'), 'Section');
  }

  sectionHeaderBlock(name: string): Block {
    return new Block(this.sectionBlock.getLocator.locator('[data-testid*="header"]').locator(`h5:text-is("${name}")`), `Section «${name}»`);
  }

  async openMaterialsTaskChecklistPreview(taskId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks/${taskId}/checklist-preview`);
  }
}
