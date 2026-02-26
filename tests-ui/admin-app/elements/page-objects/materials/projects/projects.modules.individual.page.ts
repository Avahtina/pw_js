import { Block } from '@ui/base/locators';
import { ProjectsModulesPage } from './projects.modules.page';

export class ProjectsModulesIndividualPage extends ProjectsModulesPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый индивидуальный проект');
  }
}
