import { Block } from '../../../../../base/locators';
import { ProjectsSetPage } from './projects.set.page';

export class ProjectsSetGroupPage extends ProjectsSetPage {
  get createProjectHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Новый групповой проект');
  }
}
