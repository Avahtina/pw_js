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

  get breadcrumbTasksButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Задание")'), 'Хлебная крошка «Задание»');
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

  get teamLocationDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="teamLocationDropdown"]'), 'Локация команды');
  }

  get commandTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="teamCreateOptionDropdown"]'), 'Вид формирования команды');
  }

  get taskSolutionTypeDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="taskSolutionType"]'), 'Тип загрузки решения');
  }

  // GIT

  get masterGitBlock(): Block {
    return new Block(this.page.locator('[data-testid*="GitInformation.cardRoot"]'), 'Ссылка на мастер GIT-проекта');
  }

  get masterGitFooterErrorBlock(): Block {
    return new Block(this.masterGitBlock.getLocator.locator('[data-testid*="GitFooter.error"]'), 'Ссылка на мастер GIT-проекта');
  }
}
