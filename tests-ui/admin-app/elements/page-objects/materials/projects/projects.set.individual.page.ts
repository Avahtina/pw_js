import { Block } from '../../../../../base/locators';
import { ProjectsSetPage } from './projects.set.page';

export class ProjectsSetIndividualPage extends ProjectsSetPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый индивидуальный проект');
  }
}
