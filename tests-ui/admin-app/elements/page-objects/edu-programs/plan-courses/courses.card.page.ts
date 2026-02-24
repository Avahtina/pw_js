import { Page } from '@playwright/test';

import { Block, Button, Input, MoreActions, Select, Switch, Table } from '../../../../../base/locators';
import { BasePage } from 'base/elements/page-objects/base-page';
import { BaseElement } from 'base/elements/platform-elements';
import { ProjectModal } from '../../../page-elements/materials/projects/modal/project.modal';
import { CoursesCardModal } from '../../../page-elements/edu-programs/plan-courses/modal/courses-card.modal';
import { AddProjectsDrawer } from '../../../page-elements/edu-programs/plan-courses/drawer/add-projects.drawer';
import { ScaleSettingDrawer } from '../../../page-elements/edu-programs/plan-courses/drawer/scale-setting.drawer';

export class CoursesCardPage extends BasePage {
  baseURL: string;
  base: BaseElement;
  projectModal: ProjectModal;
  coursesCardModal: CoursesCardModal;
  addProjectsDrawer: AddProjectsDrawer;
  scaleSettingDrawer: ScaleSettingDrawer;

  constructor(page: Page, baseURL: string) {
    super(page);
    this.baseURL = baseURL;
    this.base = new BaseElement(page);
    this.projectModal = new ProjectModal(page);
    this.coursesCardModal = new CoursesCardModal(page);
    this.addProjectsDrawer = new AddProjectsDrawer(page);
    this.scaleSettingDrawer = new ScaleSettingDrawer(page);
  }

  get addProjectActionButton(): MoreActions {
    return new MoreActions(this.page.locator('button:has-text("Добавить проект")'), 'Добавить проект');
  }

  get scaleSettingsButton(): Button {
    return new Button(this.page.locator('button:has-text("Настройки весов")'), 'Настройки весов');
  }

  get projectsWrapperBlock(): Block {
    return new Block(this.page.locator('[class*="goalsWrapper"]'), 'Список проектов');
  }

  get autoScaleAdjustmentSwitch(): Switch {
    return new Switch(
      this.page.locator('[class*="switchWrapper"]:has-text("Автоматическая настройка весов")').locator('input'),
      'Автоматическая настройка весов',
    );
  }

  get courseNameHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseName"]'), 'Наименование курса');
  }

  get courseTypeHeaderBlock(): Block {
    return new Block(this.page.locator('[class*="courseType"]'), 'Формат курса');
  }

  get courseNoDeadlineTypeDropdown(): Select {
    return new Select(this.page.locator('[aria-haspopup="listbox"]:text("Без дедлайна")'), 'Без дедлайна');
  }

  get contextMenuActionButton(): MoreActions {
    return new MoreActions(this.page.getByTestId('Containers.GlobalCourse.Header.Buttons.contextMenu'), 'Контекстное меню курса');
  }

  get noProjectsHereYetStubBlock(): Block {
    return new Block(this.page.getByTestId('Components.Empty').getByText('Здесь пока нет проектов'), 'Здесь пока нет проектов');
  }

  get publishStatusInfoBlock(): Block {
    return new Block(this.page.locator('[class*="publishInfo"]').first(), 'Статус публикации в курсе');
  }

  get projectsCounterInfoBlock(): Block {
    return new Block(this.page.locator('[class*="projectsCountInfo"]'), 'Счетчик проектов в курсе');
  }

  get publishOptionDisabledButton(): Button {
    return new Button(this.page.locator('li:has-text("Опубликовать")[aria-disabled="true"]'), 'Опубликовать');
  }

  get projectItemTooltipBlock(): Block {
    return new Block(this.page.locator(`[role="tooltip"]`), `Тултип ворнинга»`);
  }

  projectItemBlock(title: string): Block {
    return new Block(
      this.projectsWrapperBlock.getLocator.locator(`[data-testid="Containers.GlobalCourse.Projects.GoalItem"]:has-text("${title}")`).last(),
      `Проект: ${title}`,
    );
  }

  projectItemValuesBlock(title: string): Table {
    return new Table(this.projectItemBlock(title).getLocator.locator('[data-testid*="GoalItem"]'), `Значения проекта «${title}»`);
  }

  projectItemOrderBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator('[data-testid*="order"]'), `№ проекта «${title}»`);
  }

  projectItemDeleteIconButton(title: string): Button {
    return new Button(this.projectItemBlock(title).getLocator.locator('[data-testid*="deleteCourseButtonWrapper"]'), `Удалить проект «${title}»`);
  }

  projectItemDragAndDropIconButton(title: string): Button {
    return new Button(this.projectItemBlock(title).getLocator.locator('[data-testid*="drag"]'), `Проект «${title}»`);
  }

  projectItemConstructorsIconButton(title: string): Button {
    return new Button(this.projectItemBlock(title).getLocator.locator('[data-testid*="constructors"]'), `Конструктор проекта «${title}»`);
  }

  projectItemPeriodActionButton(title: string): MoreActions {
    return new MoreActions(this.projectItemBlock(title).getLocator.locator('[data-testid*="periodsCheckbox"]'), `Период проекта «${title}»`);
  }

  projectItemSignUpFromBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator('[data-testid*="signUpFrom"]'), `Дни регистрации проекта «${title}»`);
  }

  projectItemSignUpFromField(title: string): Input {
    return new Input(this.projectItemSignUpFromBlock(title).getLocator.getByRole('textbox'), `Дни регистрации проекта «${title}»`);
  }

  projectItemBeginFromBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator('[data-testid*="beginFrom"]'), `Дни начала выполнения проекта «${title}»`);
  }

  projectItemBeginFromField(title: string): Input {
    return new Input(this.projectItemBeginFromBlock(title).getLocator.getByRole('textbox'), `Дни начала выполнения проекта «${title}»`);
  }

  projectItemProjectHoursBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator('[data-testid*="projectHours"]'), `Дни длительности проекта «${title}»`);
  }

  projectItemProjectHoursField(title: string): Input {
    return new Input(this.projectItemProjectHoursBlock(title).getLocator.getByRole('textbox'), `Дни длительности проекта «${title}»`);
  }

  projectItemCheckFromBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator('[data-testid*="checkFrom"]'), `Дни проверки проекта «${title}»`);
  }

  projectItemCheckFromField(title: string): Input {
    return new Input(this.projectItemCheckFromBlock(title).getLocator.getByRole('textbox'), `Дни проверки проекта «${title}»`);
  }

  projectItemNoPeriodsTextBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator(':text("Период не задан")'), `Период для проекта «${title}» не задан`);
  }

  projectItemWarningBlock(title: string): Block {
    return new Block(this.projectItemBlock(title).getLocator.locator(`[class*="warningIcon"]`), `Предупреждение курса`);
  }

  async openPlanCoursesCard(globalCourseId: string): Promise<void> {
    await this.open(`${this.baseURL}/admin/course/plan/global/${globalCourseId}`);
  }
}
