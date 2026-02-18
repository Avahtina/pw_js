import { Page } from '@playwright/test';

import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button, Select } from '../../../../../../base/locators';

export class TaskPublishModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get taskPublishHeaderBlock(): Block {
    return this.headerBlock('Публикация задания');
  }

  get contentVersionDropdown(): Select {
    return new Select(this.modal.locator('[data-testid*="tagsDropdown"]'), 'Версия контента');
  }

  get languageDropdown(): Select {
    return new Select(this.modal.locator('[data-testid*="languagesDropdown"]'), 'Язык');
  }

  get imageDropdown(): Select {
    return new Select(this.modal.locator('[data-testid*="imagesDropdown"]'), 'Образ');
  }

  get publishButton(): Button {
    return new Button(this.modal.locator('button:has-text("Опубликовать")'), 'Опубликовать');
  }
}
