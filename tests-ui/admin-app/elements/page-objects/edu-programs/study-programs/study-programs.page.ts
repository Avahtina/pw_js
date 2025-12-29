import { Page } from '@playwright/test';
import { SetProgramModal } from '../../../page-elemenst/edu-programs/study-programs/modal/set-program.modal';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Table } from '../../../../../base/locators';

export class StudyProgramsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: SetProgramModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new SetProgramModal(page);
  }

  get studyProgramsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Учебные программы');
  }

  get createProgramButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать программу")'), 'Создать программу');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[data-testid*="StudyProgramsList"]'), 'Список программ');
  }

  programItemBlock(title: string): Block {
    return new Block(this.listWrapperBlock.getLocator.locator(`[data-testid*="StudyProgramItem"]:has-text("${title}")`), `Программа: ${title}`);
  }

  programItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(this.programItemBlock(title).getLocator.locator('[data-testid*="ContextMenu"]'), `Меню действий у программы «${title}»`);
  }

  programItemValuesBlock(title: string): Table {
    return new Table(this.programItemBlock(title).getLocator.locator('[data-testid*="StudyProgramItem"]'), `Значения программы «${title}»`);
  }

  async openStudyPrograms(): Promise<void> {
    await this.open(`${this.baseURL}/admin/studyPrograms`);
  }
}
