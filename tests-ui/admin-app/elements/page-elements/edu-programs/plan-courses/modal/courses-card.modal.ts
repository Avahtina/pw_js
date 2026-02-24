import { Page } from '@playwright/test';
import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button } from '../../../../../../base/locators';

export class CoursesCardModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get deleteProjectHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите удалить проект из курса?');
  }

  get yesDeleteProjectButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, удалить проект")'), 'Да, удалить проект');
  }

  get publishCourseHeaderBlock(): Block {
    return this.headerBlock('Вы уверены, что хотите опубликовать курс?');
  }

  get yesPublishButton(): Button {
    return new Button(this.modal.locator('button:has-text("Да, опубликовать")'), 'Да, опубликовать');
  }

  get closeButton(): Button {
    return new Button(this.page.locator('[class*="modalContent"]').locator('button:has-text("Закрыть")'), 'Закрыть');
  }
}
