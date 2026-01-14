import { Block } from '../../../../../base/locators';
import { ProjectsSetPage } from './projects.set.page';

export class ProjectsSetInternshipPage extends ProjectsSetPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новая стажировка');
  }
}
