import { Page } from '@playwright/test';
import { DrawerElement } from 'base/elements/platform-elements';
import { Block, Input, Select, Switch } from '../../../../../../base/locators';

export class AddCourseDrawer extends DrawerElement {
  constructor(page: Page) {
    super(page);
  }

  get addCoursesInProgramHeaderBlock(): Block {
    return this.headerBlock('Добавление курсов в программу');
  }

  get notFoundFilterStubBlock(): Input {
    return new Input(this.drawer.locator(':text("Ничего не найдено")'), 'Ничего не найдено');
  }

  get searchCourseFilterFiled(): Input {
    return new Input(this.drawer.locator('[data-testid*="SearchInput"]').locator('input'), 'Поиск по названию');
  }

  get tagsFilterDropdown(): Select {
    return new Select(this.drawer.locator('[data-testid*="TagsCombobox"]'), 'Теги');
  }

  get courseTypeFilterDropdown(): Select {
    return new Select(this.drawer.locator('[role="combobox"]:text("Все типы курсов")'), 'Типы курсов');
  }

  get courseListBlock(): Block {
    return new Block(this.drawer.getByTestId('Containers.ProjectsCurtain.ProjectsList'), 'Список курсов');
  }

  get courseListTooltipBlock(): Block {
    return new Block(this.page.locator(`[role="tooltip"]`), `Тултип ворнинга»`);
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

  courseListItemWarningBlock(courseTitle: string): Block {
    return new Block(this.courseListItemBlock(courseTitle).getLocator.locator('[class*="warningWrapper"]'), `Ворнинг дупликатов «${courseTitle}»`);
  }

  courseListItemNotPublishBlock(courseTitle: string): Block {
    return new Block(
      this.courseListItemBlock(courseTitle).getLocator.locator('[aria-label="Курс не опубликован"]'),
      `Курс «${courseTitle}»: Не опубликован`,
    );
  }
}
