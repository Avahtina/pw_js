import { Page } from '@playwright/test';

import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class ProjectCardModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get deleteTaskFromProjectHeaderBlock(): Block {
    return this.headerBlock('Вы точно хотите удалить задание из проекта?');
  }

  get yesDeleteTaskButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить задание")'), 'Да, удалить задание');
  }
}
