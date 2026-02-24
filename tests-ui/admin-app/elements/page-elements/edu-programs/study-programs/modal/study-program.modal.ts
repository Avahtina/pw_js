import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button, Input } from '../../../../../../base/locators';

export class StudyProgramModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get studyProgramTitleHeaderBlock(): Block {
    return this.headerBlock('Название учебной программы');
  }

  get publishStudyProgramHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите опубликовать учебную программу?');
  }

  get saveButton(): Button {
    return new Button(this.modal.locator('button:has-text("Сохранить")'), 'Сохранить');
  }

  get closeButton(): Button {
    return new Button(this.page.locator('[class*="modalContent"]').locator('button:has-text("Закрыть")'), 'Закрыть');
  }

  get yesPublishButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, опубликовать")'), 'Да, опубликовать');
  }

  get yesDeleteButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить")'), 'Да, удалить');
  }

  get studyProgramTitleField(): Input {
    return new Input(this.modal.locator('[data-testid*="ProgramDialogInput"]').locator('input'), 'Название программы');
  }

  deleteStudyProgramHeaderBlock(courseName: string): Block {
    return this.headerBlock(`Вы уверены, что хотите удалить курс ${courseName}?`);
  }
}
