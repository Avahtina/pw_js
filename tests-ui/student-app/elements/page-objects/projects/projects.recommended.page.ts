import { Locator } from '@playwright/test';
import { Block, Button } from 'base/locators';
import { ProjectsInitPage } from './projects.init.page';

export class ProjectsRecommendedPage extends ProjectsInitPage {
  get buttonAvaliableForSub(): Button {
    return new Button(
      this.page.getByTestId('projectsAccordion.REGISTRATION_IS_OPEN.button'),
      'Кнопка сокрытия информации в списке: Доступно для подписки',
    );
  }

  buttonTittleCard(typeCard: 'REGISTRATION_IS_OPEN' | 'REGISTRATION_IS_CLOSED' | 'IN_PROGRESS', title: string): Button {
    return new Button(
      this.page.getByTestId(`projectsAccordion.${typeCard}.collapse`).getByTestId('projectCard.container.title').getByText(title),
      `Тайтл ${title} карточки проекта`,
    );
  }

  getProjectCardByTitle(title: string): Locator {
    return this.page.getByTestId('projectCard.container').filter({
      has: this.page.getByTestId('projectCard.container.title').getByText(title),
    });
  }

  getChibProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.chip'),
      `количество опыта на карточке проекта: "${titleProject}"`,
    );
  }

  getTypeProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.subheader'),
      `Тип на карточке проекта: "${titleProject}"`,
    );
  }

  getDateProject(titleProject: string): Block {
    return new Block(
      this.getProjectCardByTitle(titleProject).getByTestId('projectCard.container.date'),
      `дата начала на карточке проекта: "${titleProject}"`,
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
    await this.open(`${this.baseURL}/projects/recommended`);
  }
}
