import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button, Input } from '../../../../../../base/locators';

export class SetProgramModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get studyProgramTitleHeaderBlock(): Block {
    return this.headerBlock('Название учебной программы');
  }

  get saveButton(): Button {
    return new Button(this.modal.locator('button:has-text("Сохранить")'), 'Сохранить');
  }

  get studyProgramTitleField(): Input {
    return new Input(this.modal.locator('[data-testid*="createProgramDialogInput"]').locator('input'), 'Название программы');
  }
}
