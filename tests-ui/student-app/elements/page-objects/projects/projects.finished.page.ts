import { Block } from 'base/locators';
import { ProjectsInitPage } from './projects.init.page';

export class ProjectsFinishedPage extends ProjectsInitPage {
  getStatusProject(titleProject: string): Block {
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
    await this.open(`${this.baseURL}/projects/finished`);
  }
}
