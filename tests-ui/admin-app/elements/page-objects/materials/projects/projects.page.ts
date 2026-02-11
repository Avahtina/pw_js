import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';

import { Block, Button, Select } from '../../../../../base/locators';
import { ProjectModal } from '../../../page-elements/materials/projects/modal/project.modal';

export class ProjectsPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: ProjectModal;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new ProjectModal(page);
  }

  get projectsHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Проекты');
  }

  get createProjectButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать проект")'), 'Создать проект');
  }

  get typeFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="typeFilter"]'), 'Тип');
  }

  get isTaskFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="isTaskFilter"]'), 'Наличие заданий');
  }

  get sortFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="sortFilter"]'), 'Сортировка');
  }

  get skillsFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="skillsFilter"]'), 'Навыки');
  }

  get tagsFilterDropdown(): Select {
    return new Select(this.page.locator('[data-testid*="tagsFilter"]'), 'Теги');
  }

  projectCardButton(title: string): Button {
    return new Button(
      this.page.locator(`[data-testid="Containers.Materials.Projects.ProjectsList.ProjectCard"]:has-text("${title}")`),
      `Карточка проекта «${title}»`,
    );
  }

  projectCardTitleBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="CardTitle"]'), `Наименование карточки проекта ${title}`);
  }

  projectCardExecutionTypeBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="ExecutionType"]'), `Тип карточки проекта ${title}`);
  }

  projectCardDurationBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="Duration"]'), `Продолжительность карточки проекта ${title}`);
  }

  projectCardDescriptionBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="CardDescription"]'), `Описание карточки проекта ${title}`);
  }

  projectCardTagNameBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="TagName"]'), `Теги карточки проекта ${title}`);
  }

  projectCardGoalXPBlock(title: string): Block {
    return new Block(this.projectCardButton(title).getLocator.locator('[data-testid*="GoalXP"]'), `XP карточки проекта ${title}`);
  }

  async openMaterialsProjects(): Promise<void> {
    await this.open(`${this.baseURL}/admin/materials/projects`);
  }
}
