import { Page } from '@playwright/test';

import { ModalElement } from 'base/elements/platform-elements';
import { Block, Button, Select } from '../../../../../../base/locators';

export class ProjectModal extends ModalElement {
  constructor(page: Page) {
    super(page);
  }

  get createProjectHeaderBlock(): Block {
    return this.headerBlock('Создать проект');
  }

  get projectTypeDropdown(): Select {
    return new Select(this.modal.getByTestId('Pages.Materials.Projects.CreateProject.Dropdown'), 'Тип проекта');
  }

  get createProjectButton(): Button {
    return new Button(this.modal.locator('button:has-text("Создать проект")'), 'Создать проект');
  }
}
