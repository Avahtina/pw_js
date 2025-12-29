import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Input, Switch } from '../../../../../../base/locators';

export class AddCourseDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get addCoursesInProgramHeaderBlock(): Block {
    return this.headerBlock('Добавление курсов в программу');
  }

  get searchCourseFilterFiled(): Input {
    return new Input(this.drawer.locator('[data-testid*="SearchInput"]').locator('input'), 'Поиск по названию');
  }

  get courseListBlock(): Block {
    return new Block(this.drawer.getByTestId('Containers.ProjectsCurtain.ProjectsList'), 'Список курсов');
  }

  courseListItemBlock(courseTitle: string): Block {
    return new Block(
      this.courseListBlock.getLocator.locator(`[data-testid="Containers.ProjectsCurtain.ProjectsList.ProjectListItem"]:has-text("${courseTitle}")`),
      `Проект «${courseTitle}»`,
    );
  }

  courseListItemCheckbox(courseTitle: string): Switch {
    return new Switch(this.courseListItemBlock(courseTitle).getLocator.getByRole('checkbox'), `Курс «${courseTitle}»: Переключатель`);
  }

  courseListItemNotPublishBlock(courseTitle: string): Block {
    return new Block(
      this.courseListItemBlock(courseTitle).getLocator.locator('[aria-label="Курс не опубликован"]'),
      `Курс «${courseTitle}»: Не опубликован`,
    );
  }
}
