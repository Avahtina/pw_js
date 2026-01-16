import { Block } from '../../../../../base/locators';
import { ProjectsModulesPage } from './projects.modules.page';

export class ProjectsModulesGenericPage extends ProjectsModulesPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый экзаменационный тест');
  }
}
