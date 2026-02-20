import { Page } from '@playwright/test';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Select, Table } from '@ui/base/locators';

export class CoursesPage extends BasePage {
  baseURL: string;
  base: BaseElement;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
  }

  get coursesHeaderBlock(): Block {
    return this.base.pageHeaderBlock('Курсы');
  }

  get createCourseButton(): Button {
    return new Button(this.page.locator('button:has-text("Создать курс")'), 'Создать курс');
  }

  get listWrapperBlock(): Block {
    return new Block(this.page.locator('[data-test-id*="CourseList.listWrapper"]'), 'Список курсов');
  }

  courseItemBlock(title: string): Block {
    return new Block(
      this.listWrapperBlock.getLocator.locator(`[data-testid="containers.PlanCourses.CourseList.CourseItem"]:has-text("${title}")`),
      `Курс: ${title}`,
    );
  }

  courseItemContextMenuAction(title: string): MoreActions {
    return new MoreActions(this.courseItemBlock(title).getLocator.locator('[data-testid*="ContextMenu"]'), `Меню действий у курса «${title}»`);
  }

  courseItemConstructorButton(title: string): Button {
    return new Button(this.courseItemBlock(title).getLocator.locator('[data-testid*="constructors"]'), `Меню конструктора правил курса «${title}»`);
  }

  courseItemPublishedBlock(title: string): Block {
    return new Block(this.courseItemBlock(title).getLocator.locator('[data-testid*="published"]'), `Курс «${title}» опубликован`);
  }

  courseItemNotPublishedBlock(title: string): Block {
    return new Block(this.courseItemBlock(title).getLocator.locator('[data-testid*="notPublished"]'), `Курс «${title}» не опубликован`);
  }

  courseItemValuesBlock(title: string): Table {
    return new Table(
      this.courseItemBlock(title).getLocator.locator('[data-test-id*="CourseItem"], [data-testid*="CourseItem"]'),
      `Значения курса «${title}»`,
    );
  }

  courseFilterDropdown(filterName: 'Статус публикации' | 'Тип курса' | 'Тип дедлайна' | 'Теги'): Select {
    return new Select(this.page.locator(`[class*="dropdownWrapper"]:has-text("${filterName}")`).locator('[class*="MuiInputBase-root"]'), filterName);
  }

  async openPlanCourses(): Promise<void> {
    await this.open(`${this.baseURL}/admin/planCourses`);
  }
}
