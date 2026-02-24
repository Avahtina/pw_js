import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, Select } from '../../../../../base/locators';

export class TasksPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get taskHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Задания');
  }

  get createTaskButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать задание' }), 'Создать задание');
  }

  get createTaskButtonDelete(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать задание' }), 'Создать задание');
  }

  get createCheckListButton(): Button {
    return new Button(this.page.locator('button', { hasText: 'Создать чек-лист' }), 'Создать чек-лист');
  }

  get presentInProjectFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="containers.Materials.Tasks.TasksSearchContainer.isInModule"]'), 'Все типы');
  }

  get skillsFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="containers.Materials.Tasks.TasksSearchContainer.skills.filter"]'), 'Навыки');
  }

  get sortingFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="containers.Materials.Tasks.TasksSearchContainer.sort.filter"]'), 'Сортировка');
  }

  get typeProjectFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="containers.Materials.Tasks.TasksSearchContainer.projectType.filter"]'), 'Тип проекта');
  }

  get tagsFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid="containers.Materials.Tasks.TasksSearchContainer.tags"]'), 'Теги');
  }

  taskCardButton(title: string): Button {
    return new Button(
      this.page.locator(`[data-testid="Containers.Materials.Tasks.TaskList.TaskCard"]:has-text("${title}")`),
      `Карточка задания «${title}»`,
    );
  }

  taskCardTitleBlock(title: string): Block {
    return new Button(this.taskCardButton(title).getLocator.locator('[data-testid*="TaskCard.Title"]'), `Наименование задания «${title}»`);
  }

  taskCardTagsBlock(title: string): Block {
    return new Button(this.taskCardButton(title).getLocator.locator('[data-testid*="TagList.TagName"]'), `Теги задания «${title}»`);
  }

  taskCardXpBlock(title: string): Block {
    return new Button(this.taskCardButton(title).getLocator.locator('[data-testid*="TaskCard.TaskXP"]'), `XP задания «${title}»`);
  }

  async openMaterialsTasks(): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/tasks`);
  }
}
