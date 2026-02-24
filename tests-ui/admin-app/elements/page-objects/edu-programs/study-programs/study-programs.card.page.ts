import { Page } from '@playwright/test';
import { StudyProgramModal } from '../../../page-elements/edu-programs/study-programs/modal/study-program.modal';
import { AddCourseDrawer } from '../../../page-elements/edu-programs/study-programs/drawer/add-course.drawer';

import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { Block, Button, MoreActions, Table } from '../../../../../base/locators';

export class StudyProgramsCardPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  modal: StudyProgramModal;
  addCourseDrawer: AddCourseDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.modal = new StudyProgramModal(page);
    this.addCourseDrawer = new AddCourseDrawer(page);
  }

  get coursesWrapperBlock(): Block {
    return new Block(this.page.getByTestId('Containers.StudyProgram.List'), 'Список курсов');
  }

  get addCourseButton(): Button {
    return new Button(this.page.locator('button:has-text("Добавить курс")'), 'Добавить курс');
  }

  get cursesCounterInfoBlock(): Block {
    return new Block(this.page.locator('[class*="projectsCountInfo"]'), 'Счетчик курсов в программе');
  }

  get projectNameHeaderBlock(): Block {
    return new Block(this.page.locator('[data-testid*="PageHeader.Title"]'), 'Наименование программы');
  }

  get contextMenuActionButton(): MoreActions {
    return new MoreActions(this.page.getByTestId('Containers.StudyProgram.Header.contextMenu'), 'Контекстное меню программы');
  }

  get noCoursesHereYetStubTitleBlock(): Block {
    return new Block(this.page.getByTestId('Components.Empty').getByText('Здесь пока нет курсов'), 'Здесь пока нет курсов');
  }

  get noCoursesHereYetStubSubtitleBlock(): Button {
    return new Button(this.page.getByTestId('Components.Empty.Subtitle').getByText('добавить курс'), 'Вы можете добавить курс');
  }

  get breadcrumbStudyProgramsButton(): Button {
    return new Button(this.page.locator('[class*="breadcrumb"]:text-is("Учебные программы")'), 'Хлебная крошка «Учебные программы»');
  }

  get publishStatusInfoBlock(): Block {
    return new Block(this.page.locator('[class*="publishInfo"]').locator('[class*="Text"]'), 'Статус публикации программы');
  }

  get publishOptionDisabledButton(): Button {
    return new Button(this.page.locator('li:has-text("Опубликовать")[aria-disabled="true"]'), 'Опубликовать');
  }

  get courseItemTooltipBlock(): Block {
    return new Block(this.page.locator(`[role="tooltip"]`), `Тултип ворнинга»`);
  }

  courseItemBlock(title: string): Block {
    return new Block(this.coursesWrapperBlock.getLocator.locator(`[data-rbd-draggable-context-id]:has-text("${title}")`), `Курс: ${title}`);
  }

  courseItemWarningBlock(title: string): Block {
    return new Block(this.courseItemBlock(title).getLocator.locator(`[class*="warningIcon"]`), `Предупреждение курса`);
  }

  projectItemValuesBlock(title: string): Table {
    return new Table(this.courseItemBlock(title).getLocator.locator('[data-testid*="GoalItem"]'), `Значения проекта «${title}»`);
  }

  courseItemOrderBlock(title: string): Block {
    return new Block(this.courseItemBlock(title).getLocator.locator('[data-testid*="order"]'), `№ курса «${title}»`);
  }

  courseItemDeleteIconButton(title: string): Button {
    return new Button(this.courseItemBlock(title).getLocator.locator('[data-testid*="delete"]'), `Удалить курс «${title}»`);
  }

  courseItemDragAndDropIconButton(title: string): Button {
    return new Button(this.courseItemBlock(title).getLocator.locator('[data-testid*="drag"]'), `Курс «${title}»`);
  }

  async openStudyProgramCard(studyProgramId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/studyPrograms/${studyProgramId}`);
  }
}
