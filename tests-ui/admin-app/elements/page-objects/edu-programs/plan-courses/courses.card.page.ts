import { Page } from '@playwright/test';

import { Block, Button, MoreActions } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { CoursesCardModal } from '../../../page-elemenst/edu-programs/plan-courses/modal/courses-card.modal';
import { AddProjectsDrawer } from '../../../page-elemenst/edu-programs/plan-courses/drawer/add-projects.drawer';

export class CoursesCardPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: CoursesCardModal;
  addProjectsDrawer: AddProjectsDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new CoursesCardModal(page);
    this.addProjectsDrawer = new AddProjectsDrawer(page);
  }

  get addProjectButton(): MoreActions {
    return new MoreActions(this.page.locator('button:has-text("Добавить проект")'), 'Добавить проект');
  }

  get projectsWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="goalsWrapper"]'), 'Список проектов');
  }

  get courseNameHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseName"]'), 'Наименование курса');
  }

  get courseTypeHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseType"]'), 'Формат курса');
  }

  get courseNoDeadlineTypeBlock(): Block {
    return new Block(this.page.locator('[value="NO_DEADLINE"]'), 'Без дедлайна');
  }

  get contextMenuActionButton(): MoreActions {
    return new MoreActions(this.page.getByTestId('Containers.GlobalCourse.Header.Buttons.contextMenu'), 'Контекстное меню курса');
  }

  get noProjectsHereYetStubBlock(): Block {
    return new Block(this.page.getByTestId('Components.Empty').getByText('Здесь пока нет проектов'), 'Формат курса');
  }

  get publishStatusInfoBlock(): Block {
    return new Block(this.page.locator('[class*="publishInfo"]'), 'Статус публикации в курсе');
  }

  get projectsCounterInfoBlock(): Block {
    return new Block(this.page.locator('[class*="projectsCountInfo"]'), 'Счетчик проектов в курсе');
  }

  projectsItemBlock(title: string): Block {
    return new Block(
      this.projectsWrapperBlock.getLocator.locator(`[data-testid="Containers.GlobalCourse.Projects.GoalItem"]:has-text("${title}")`),
      `Проект: ${title}`,
    );
  }

  projectsItemDeleteIconButton(title: string): Button {
    return new Button(this.projectsItemBlock(title).getLocator.locator('[data-testid*="deleteCourseButtonWrapper"]'), `Удалить проект «${title}»`);
  }

  async openPlanCoursesCard(globalCourseId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/course/plan/global/${globalCourseId}`);
  }
}
