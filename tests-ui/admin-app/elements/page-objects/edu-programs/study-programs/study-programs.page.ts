import { Page } from '@playwright/test';
import { StudyProgramModal } from '../../../page-elemenst/edu-programs/study-programs/modal/study-program.modal';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Table } from '../../../../../base/locators';

export class StudyProgramsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: StudyProgramModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new StudyProgramModal(page);
  }

  get studyProgramsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Учебные программы');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[data-testid*="StudyProgramsList"]'), 'Список программ');
  }

  get createProgramButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать программу")'), 'Создать программу');
  }

  get publishProgramActionButton(): Button {
    return new Button(this.page.locator('li:has-text("Опубликовать программу")'), 'Действие «Опубликовать программу»');
  }

  programItemBlock(title: string): Block {
    return new Block(this.listWrapperBlock.getLocator.locator(`[class*="studyProgramsItemRow"]:has-text("${title}")`), `Программа: ${title}`);
  }

  programItemValuesBlock(title: string): Table {
    return new Table(this.programItemBlock(title).getLocator.locator('[data-testid*="StudyProgramItem"]'), `Значения программы «${title}»`);
  }

  programItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(
      this.programItemBlock(title).getLocator.locator('[data-testid*="contextMenuButton"]'),
      `Меню действий у программы «${title}»`,
    );
  }

  programItemPublishStatusBlock(title: string): Block {
    return new Block(this.programItemBlock(title).getLocator.locator('[data-testid*="publishStatus"]'), `Статус публикации программы «${title}»`);
  }

  async openStudyPrograms(): Promise<void> {
    await this.open(`${this.baseURL}/admin/studyPrograms`);
  }
}
