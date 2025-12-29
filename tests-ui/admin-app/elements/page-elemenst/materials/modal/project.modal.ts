import { Page } from '@playwright/test';

import { Block } from '../../../../../base/locators';
import { ModalElement } from 'base/elements/platform-elements';

export class ProjectModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get createProjectHeaderBlock(): Block {
    return this.headerBlock('Создать проект');
  }
}
