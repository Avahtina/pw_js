import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Input, Switch } from '../../../../../../base/locators';

export class AddProjectsDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get addProjectsHeaderBlock(): Block {
    return this.headerBlock('Добавление проектов в курс');
  }

  get searchProjectsFilterFiled(): Input {
    return new Input(this.drawer.locator('[data-testid*="SearchInput"]').locator('input'), 'Поиск по названию');
  }

  get projectListBlock(): Block {
    return new Block(this.drawer.getByTestId('Containers.ProjectsCurtain.ProjectsList'), 'Список проектов');
  }

  get projectListTooltipBlock(): Block {
    return new Block(this.page.locator(`[role="tooltip"]`), `Тултип ворнинга»`);
  }

  projectListItemBlock(projectTitle: string): Block {
    return new Block(
      this.projectListBlock.getLocator.locator(`[data-testid="Containers.ProjectsCurtain.ProjectsList.ProjectListItem"]:has-text("${projectTitle}")`),
      `Проект «${projectTitle}»`,
    );
  }

  projectListItemWarningBlock(courseTitle: string): Block {
    return new Block(this.projectListItemBlock(courseTitle).getLocator.locator('[class*="warningWrapper"]'), `Ворнинг дупликатов «${courseTitle}»`);
  }

  projectListItemCheckbox(projectTitle: string): Switch {
    return new Switch(this.projectListItemBlock(projectTitle).getLocator.getByRole('checkbox'), `Проект «${projectTitle}»: Переключатель`);
  }
}
