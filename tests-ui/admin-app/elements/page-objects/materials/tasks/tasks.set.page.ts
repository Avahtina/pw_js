import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Input, Select } from '../../../../../base/locators';

export class TasksSetPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get createTaskHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новое задание');
  }

  get createTaskButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать задание' }), 'Создать задание');
  }

  // Общая информация

  get titleField(): Input {
    return new Input(this.page.locator('[name="name"]'), 'Название задания');
  }

  get tagsDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="tags"]'), 'Теги');
  }

  get projectTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="assignmentType"]'), 'Тип проекта');
  }

  get taskSolutionTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="taskSolutionType"]'), 'Тип загрузки решения');
  }
}
