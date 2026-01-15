import { Block } from '../../../../../base/locators';
import { ProjectsModulesPage } from './projects.modules.page';

export class ProjectsModulesInternshipPage extends ProjectsModulesPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новая стажировка');
  }
}
