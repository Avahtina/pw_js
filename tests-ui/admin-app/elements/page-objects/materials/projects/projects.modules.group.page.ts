import { Block } from '../../../../../base/locators';
import { ProjectsModulesPage } from './projects.modules.page';

export class ProjectsModulesGroupPage extends ProjectsModulesPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый групповой проект');
  }
}
