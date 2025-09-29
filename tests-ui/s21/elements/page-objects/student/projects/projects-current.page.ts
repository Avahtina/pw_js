import { BrowserContext, Page } from '@playwright/test';
import { Block } from 'base/locators';
import { BaseElement } from '../../../../../base/elements/s21-elements/base.element';
import { ProjectsInitPage } from './projects.init.page';

export class ProjectCurrentPage extends ProjectsInitPage {
  context: BrowserContext;
  base: BaseElement;

  constructor(page: Page, context: BrowserContext, baseURL: string) {
    super(page, context, baseURL);
    this.context = context;
    this.base = new BaseElement(page);
  }

  getStatusProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.chip'),
      `количество опыта на карточке проекта: "${titleProject}"`,
    );
  }

  getTypeProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.subheader'),
      `Статус на карточке проекта: "${titleProject}"`,
    );
  }

  getEndDateProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.date'),
      `дата окончания на карточке проекта: "${titleProject}"`,
    );
  }

  getDescriptionProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.description'),
      `описание на карточке проекта: "${titleProject}"`,
    );
  }

  getTimeProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.date'),
      `время задания на карточке проекта: "${titleProject}"`,
    );
  }

  async openProject(): Promise<void> {
    await this.open(`${this.baseURL}/finished`);
  }
}
