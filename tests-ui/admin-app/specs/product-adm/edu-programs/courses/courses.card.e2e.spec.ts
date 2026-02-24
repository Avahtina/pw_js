import { ATTEMPT_COUNT_FORMULA, AUTH_DATA, COURSE_TYPE, DEADLINE_TYPE } from '../../../../../../utils/data';
import { expect, test } from '../../../../fixtures/employee.fixtures';

import { DateEnum } from '../../../../../../utils/enums';
import { CommonHelper, DataHelper, GeneratorHelper, PluralHelper } from '../../../../../../utils/helpers';
import {
  AdditionalAttributesRequest,
  CourseGoalRequest,
  CourseMetaRequest,
  StudyProgramRequest,
  TaskMetaRequest,
} from '../../../../../../tests-api/model/request';
import { CourseType, DeadlineType, S21StudyProgramCourseInput, TaskCheckEnum } from '../../../../../../utils/graphql/generated/schema.generated';

let studyProgramData: { id: string; name: string };
let courseData: { id: string; title: string; experience: number; subjectId: string; courseType: CourseType };

const toastMessage = { add: 'Курс сохранен', publish: 'Курс опубликован', scale: 'Настройки весов сохранены' };
const projectCountLabel = (count: number): string => PluralHelper.getProjectLabel(count);

test.describe('Администратор продукта → Образовательные программы → Курсы → Страница курса', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    studyProgramData = await apiHelper.s21StudyProgram.createStudyProgram();
    const courseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
  });

  test('#ID-44699 Удалить проект', async ({ coursesCardPage, apiHelper }) => {
    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const taskModel2 = new TaskMetaRequest();
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    const projectData2 = await apiHelper.createProject([taskData2.id]);

    const courseGoalModels = [projectData1.id, projectData2.id].map((id) => new CourseGoalRequest({ goalId: id }));
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, courseGoalModels);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(2));
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemDeleteIconButton(projectData1.title).click();
    await expect(coursesCardPage.coursesCardModal.deleteProjectHeaderBlock.getLocator).toBeVisible();

    await coursesCardPage.coursesCardModal.yesDeleteProjectButton.click();
    await expect(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeHidden();
    await expect(coursesCardPage.projectItemBlock(projectData2.title).getLocator).toBeVisible();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
  });

  test('#ID-44711 Добавить существующий проект', async ({ coursesCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(0));
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectActionButton.chooseOption('Добавить существующий проект');
    await expect(coursesCardPage.addProjectsDrawer.addProjectsHeaderBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectsDrawer.searchProjectsFilterFiled.fill(projectData.title);
    await expect(coursesCardPage.addProjectsDrawer.projectListItemBlock(projectData.title).getLocator).toBeVisible();

    await coursesCardPage.addProjectsDrawer.projectListItemCheckbox(projectData.title).click();
    await expect(coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.click();
    await expect(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.addButton.click();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
  });

  test.fail('#ID-118197 Создать новый проект [https://jira.21-school.ru/browse/PFE-671]', async ({ coursesCardPage }) => {
    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(0));
    await expect.soft(coursesCardPage.noProjectsHereYetStubBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectActionButton.chooseOption('Создать новый проект');
    await expect(coursesCardPage.projectModal.createProjectHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-44715 Отредактировать период проекта', async ({ coursesCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemPeriodActionButton(projectData.title).chooseOption('Выключены');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemNoPeriodsTextBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodActionButton(projectData.title).chooseOption('Только регистрация');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodActionButton(projectData.title).chooseOption('Включены');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeVisible();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodActionButton(projectData.title).chooseOption('Начало выполнения и длительность');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();
  });

  test('#ID-118200 Отредактировать период у индивидуального проекта с заданием без автоматической проверки', async ({
    coursesCardPage,
    apiHelper,
  }) => {
    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.STUDENT_BY_STUDENT });
    const taskData = await apiHelper.createGitLabTask(taskModel);

    const projectData = await apiHelper.createProject([taskData.id]);
    const message = `Для индивидуального проекта с периодом “Начало выполнения и длительность” в настройках задания допустимо наличие только автоматической проверки: '${projectData.title}'`;

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemPeriodActionButton(projectData.title).chooseOption('Начало выполнения и длительность');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock('Курс не сохранен').getLocator).toBeVisible();
    await expect(coursesCardPage.base.toastBlock(message).getLocator).toBeVisible();
  });

  test('#ID-44707 Отредактировать дни регистрации проекта', async ({ coursesCardPage, apiHelper }) => {
    const signUpFrom = GeneratorHelper.rangeNumber(1, 100).toString();

    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemSignUpFromBlock(projectData.title).setFocus();
    await coursesCardPage.projectItemSignUpFromField(projectData.title).fill(signUpFrom);

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toHaveText(`${signUpFrom}дн`);
  });

  test('#ID-44708 Отредактировать дни начала выполнения проекта', async ({ coursesCardPage, apiHelper }) => {
    const beginFrom = GeneratorHelper.rangeNumber(1, 100).toString();

    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemBeginFromBlock(projectData.title).setFocus();
    await coursesCardPage.projectItemBeginFromField(projectData.title).fill(beginFrom);

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toHaveText(`${beginFrom}дн`);
  });

  test('#ID-44703 Отредактировать дни длительности проекта', async ({ coursesCardPage, apiHelper }) => {
    const projectHours = GeneratorHelper.rangeNumber(1, 100).toString();

    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemProjectHoursBlock(projectData.title).setFocus();
    await coursesCardPage.projectItemProjectHoursField(projectData.title).fill(projectHours);

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toHaveText(`${projectHours}ч`);
  });

  test('#ID-44704 Отредактировать дни проверки проекта', async ({ coursesCardPage, apiHelper }) => {
    const checkFrom = GeneratorHelper.rangeNumber(1, 100).toString();

    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemCheckFromBlock(projectData.title).setFocus();
    await coursesCardPage.projectItemCheckFromField(projectData.title).fill(checkFrom);

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toHaveText(`${checkFrom}дн`);
  });

  test('#ID-44716 Перейти в конструктор проекта', async ({ coursesCardPage, coursesConfiguratorPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);

    await coursesCardPage.projectItemConstructorsIconButton(projectData.title).click();
    await expect(coursesConfiguratorPage.configuratorNameHeaderBlock.getLocator).toHaveText(`Конструктор ${projectData.title}`);
  });

  test('#ID-44719 Изменить порядок проектов', async ({ coursesCardPage, apiHelper }) => {
    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const taskModel2 = new TaskMetaRequest();
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    const projectData2 = await apiHelper.createProject([taskData2.id]);

    const courseGoalModels = [projectData1.id, projectData2.id].map((id, i) => new CourseGoalRequest({ goalId: id, order: i }));
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, courseGoalModels);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect(coursesCardPage.projectItemOrderBlock(projectData1.title).getLocator).toHaveText('1');
    await expect(coursesCardPage.projectItemOrderBlock(projectData2.title).getLocator).toHaveText('2');

    const target = coursesCardPage.projectItemDragAndDropIconButton(projectData2.title);
    await coursesCardPage.projectItemDragAndDropIconButton(projectData1.title).dragTo(target);

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesCardPage.projectItemOrderBlock(projectData1.title).getLocator).toHaveText('2');
    await expect(coursesCardPage.projectItemOrderBlock(projectData2.title).getLocator).toHaveText('1');
  });

  test.fail('#ID-44705 Настроить вес проектов [https://jira.21-school.ru/browse/PFE-670]', async ({ coursesCardPage, apiHelper }) => {
    const maxSalePercent = 100;
    const scalePercent1 = GeneratorHelper.rangeNumber(1, maxSalePercent);
    const scalePercent2 = maxSalePercent - scalePercent1;

    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const taskModel2 = new TaskMetaRequest();
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    const projectData2 = await apiHelper.createProject([taskData2.id]);

    const courseGoalModels = [projectData1.id, projectData2.id].map((id, i) => new CourseGoalRequest({ goalId: id, order: i }));
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, courseGoalModels);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect(coursesCardPage.scaleSettingsButton.getLocator).toBeDisabled();

    await coursesCardPage.autoScaleAdjustmentSwitch.click();
    await expect(coursesCardPage.scaleSettingsButton.getLocator).toBeEnabled();

    await coursesCardPage.scaleSettingsButton.click();
    await expect(coursesCardPage.scaleSettingDrawer.scaleSettingHeaderBlock.getLocator).toBeVisible();

    await coursesCardPage.scaleSettingDrawer.projectItemScaleField(projectData1.title).fill(scalePercent1.toString());
    await coursesCardPage.scaleSettingDrawer.projectItemScaleField(projectData2.title).fill(scalePercent2.toString());

    await Promise.all([
      coursesCardPage.scaleSettingDrawer.page.waitForResponse('**/graphql*'),
      coursesCardPage.scaleSettingDrawer.projectItemScaleField(projectData1.title).fill(scalePercent1.toString()),
    ]);
    await Promise.all([
      coursesCardPage.scaleSettingDrawer.page.waitForResponse('**/graphql*'),
      coursesCardPage.scaleSettingDrawer.projectItemScaleField(projectData2.title).fill(scalePercent2.toString()),
    ]);

    const totalScaleCells = await coursesCardPage.scaleSettingDrawer.projectItemScaleTotalCountBlock.getAllCells();
    expect.soft(totalScaleCells[1], 'Проверка колонки «XP»').toEqual(courseData.experience.toString());
    expect.soft(totalScaleCells[2], 'Проверка колонки «Вес»').toEqual(`${maxSalePercent}%`);

    await coursesCardPage.scaleSettingDrawer.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.scale).getLocator).toBeVisible();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
  });

  [
    { ID: '44861', TYPE: DEADLINE_TYPE.COURSE },
    { ID: '44858', TYPE: DEADLINE_TYPE.PROJECT },
  ].forEach((obj) => {
    test(`#ID-${obj.ID} Изменить тип дедлайна «${obj.TYPE}» в курсе с проектами`, async ({ coursesCardPage, apiHelper }) => {
      const taskModel = new TaskMetaRequest();
      const taskData = await apiHelper.createGitLabTask(taskModel);
      const projectData = await apiHelper.createProject([taskData.id]);

      const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
      await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

      await coursesCardPage.openPlanCoursesCard(courseData.id);
      await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
      await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

      await coursesCardPage.courseNoDeadlineTypeDropdown.chooseOption(obj.TYPE);
      await coursesCardPage.base.saveButton.click();
      await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    });
  });

  [
    { ID: '118194', TYPE: DEADLINE_TYPE.COURSE },
    { ID: '118193', TYPE: DEADLINE_TYPE.PROJECT },
  ].forEach((obj) => {
    test(`#ID-${obj.ID} Изменить тип дедлайна «${obj.TYPE}» в курсе без проектов`, async ({ coursesCardPage }) => {
      await coursesCardPage.openPlanCoursesCard(courseData.id);
      await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);

      await coursesCardPage.courseNoDeadlineTypeDropdown.chooseOption(obj.TYPE);
      await coursesCardPage.base.saveButton.click();
      await expect(coursesCardPage.base.toastBlock('Курс не сохранен').getLocator).toBeVisible();
      await expect(coursesCardPage.base.toastBlock('Невозможно сохранить курс без проектов').getLocator).toBeVisible();
    });
  });

  test('#ID-118195 Опубликовать курс', async ({ coursesCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);

    await coursesCardPage.contextMenuActionButton.chooseOption('Опубликовать');
    await expect(coursesCardPage.coursesCardModal.publishCourseHeaderBlock.getLocator).toBeVisible();

    await coursesCardPage.coursesCardModal.yesPublishButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.publish).getLocator).toBeVisible();
    await expect(coursesCardPage.publishStatusInfoBlock.getLocator).toHaveText('Курс опубликован');
  });

  test('#ID-44633 Отредактировать курс', async ({ coursesPage, coursesCardPage, coursesSetPage, apiHelper }) => {
    const newCourseModel = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.COURSE, [courseGoalModel]);

    const subjects = await apiHelper.dictionary.getSubjects();
    const currentDate = CommonHelper.getDateInFormat(new Date(), DateEnum.ddMMyyyy);
    const subject = DataHelper.getElementByProperty(subjects, 'id', courseData.subjectId);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect(coursesCardPage.courseTypeHeaderBlock.getLocator).toHaveText(COURSE_TYPE[courseData.courseType]);

    await coursesCardPage.contextMenuActionButton.chooseOption('Настройки глобального курса');
    await expect(coursesSetPage.base.pageHeaderBlock(courseData.title).getLocator).toBeVisible();

    await expect.soft(coursesSetPage.base.saveButton.getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.subjectDropdown.getLocator).toHaveText(subject.name);

    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.INTENSIVE).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.MARATHON).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.MODULE_PROJECT).getLocator).toBeDisabled();
    await expect.soft(coursesSetPage.courseTypeRadioButton(CourseType.SEPARATE_PROJECTS).getLocator).toBeDisabled();

    await expect.soft(coursesSetPage.projectsInCourseCountBlock.getLocator).toHaveText(projectCountLabel(1));
    await expect.soft(coursesSetPage.projectsInCourseErrorTextBlock.getLocator).toHaveText('Курс не опубликован');

    await coursesSetPage.titleField.fill(newCourseModel.name);
    await coursesSetPage.descriptionField.fill(newCourseModel.description);
    await coursesSetPage.tagsDropdown.fillAndChooseOption(newCourseModel.contentTags[0].tagName);
    await coursesSetPage.experienceField.fill(newCourseModel.experience.toString());
    await coursesSetPage.percentageOfCompletionField.fill(newCourseModel.percentageOfCompletion.toString());
    await coursesSetPage.attemptCountingFormulaDropdown.chooseOption(ATTEMPT_COUNT_FORMULA.LAST);
    await coursesSetPage.attemptsCountField.fill(newCourseModel.attemptsCount.toString());

    await coursesSetPage.base.saveButton.click();
    await expect(coursesSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect(coursesSetPage.base.pageHeaderBlock(newCourseModel.name).getLocator).toBeVisible();

    await coursesSetPage.breadcrumbCoursesButton.click();
    await expect(coursesPage.coursesHeaderBlock.getLocator).toBeVisible();

    await coursesPage.base.filterSearchBarField.fill(newCourseModel.name);
    await expect(coursesPage.courseItemBlock(newCourseModel.name).getLocator).toBeVisible();

    const courseCells = await coursesPage.courseItemValuesBlock(newCourseModel.name).getAllCells();
    expect.soft(courseCells[0], 'Проверка колонки «Статус публикации»').toEqual('Не опубликован');
    expect.soft(courseCells[1], 'Проверка колонки «Курс»').toEqual(newCourseModel.name);
    expect.soft(courseCells[2], 'Проверка колонки «Тип курса»').toEqual(COURSE_TYPE.INTENSIVE);
    expect.soft(courseCells[3], 'Проверка колонки «Тип дедлайна»').toEqual(DEADLINE_TYPE.COURSE);
    expect.soft(courseCells[4], 'Проверка колонки «Количество проектов»').toEqual(projectCountLabel(1));
    expect.soft(courseCells[5], 'Проверка колонки «Время последнего изменения»').toContain(currentDate);
    expect.soft(courseCells[6], 'Проверка колонки «Теги»').toContain(newCourseModel.contentTags[0].tagName);
  });

  test('#ID-118310 Добавить дубликат проекта в нескольких учебных программах', async ({ coursesCardPage, apiHelper }) => {
    const modalHeader = 'Найдены повторяющиеся задания';
    const modalText =
      'При сохранении курса были обнаружены задания, которые повторяются в учебных программах. Перед публикацией необходимо убрать повторы.';

    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);
    const studyProgramData1 = await apiHelper.s21StudyProgram.createStudyProgram();

    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const autotestsWeightsData = await apiHelper.systemAdmin.getAutotestWeights(taskData1.id);
    await apiHelper.systemAdmin.updateAutotestWeights([{ id: autotestsWeightsData[0].autotests[0].id, weight: 100 }], taskData1.id);

    const softSkillTypesData = await apiHelper.school21.getSoftSkillTypes();
    const softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);

    const settingsModel = new AdditionalAttributesRequest({ softSkillPercentage: [{ softSkillTypeId: softSkillTypeData.id, percentage: 100 }] });

    await apiHelper.businessAdmin.saveTaskAdditionalAttributes({
      ...settingsModel,
      taskId: taskData1.id,
    });

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const tooltipWarningMessage = `Задание ${projectData1.title} повторяется в учебных программах: ${studyProgramData.name}, ${studyProgramData1.name}`;
    const toastWarningMessage = `Задание - ${projectData1.title} повторяется в : ${studyProgramData.name}, ${studyProgramData1.name}`;
    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData1.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData1.id, [courseGoalModel]);

    const courseGoalModel2 = new CourseGoalRequest({ goalId: projectData1.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData2.id, DeadlineType.NO_DEADLINE, [courseGoalModel2]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData2.id, [courseGoalModel2]);

    const programCoursesData1: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData1.id };
    const programCoursesData2: S21StudyProgramCourseInput = { order: 1, globalCourseId: courseData2.id };

    const studyProgramModel = new StudyProgramRequest({
      studyProgramId: studyProgramData.id,
      studyProgramCourses: [programCoursesData1, programCoursesData2],
    });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    const studyProgramModel1 = new StudyProgramRequest({
      studyProgramId: studyProgramData1.id,
      studyProgramCourses: [programCoursesData1, programCoursesData2],
    });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel1);

    await coursesCardPage.openPlanCoursesCard(courseData1.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectActionButton.chooseOption('Добавить существующий проект');
    await expect(coursesCardPage.addProjectsDrawer.addProjectsHeaderBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectsDrawer.searchProjectsFilterFiled.fill(projectData1.title);
    await expect(coursesCardPage.addProjectsDrawer.projectListItemBlock(projectData1.title).getLocator).toBeVisible();

    await coursesCardPage.addProjectsDrawer.projectListItemCheckbox(projectData1.title).click();
    await expect(coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.click();
    await expect(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.projectListItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.addProjectsDrawer.projectListTooltipBlock.getLocator).toContainText(tooltipWarningMessage);

    await coursesCardPage.addProjectsDrawer.addButton.click();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.coursesCardModal.headerBlock(modalHeader).getLocator).toBeVisible();
    await expect(coursesCardPage.coursesCardModal.textBlock(modalText).getLocator).toBeVisible();

    await coursesCardPage.coursesCardModal.closeButton.click();
    await expect(coursesCardPage.base.toastBlock(toastWarningMessage).getLocator).toBeVisible();

    await coursesCardPage.projectItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.projectItemTooltipBlock.getLocator.last()).toContainText(tooltipWarningMessage);

    await coursesCardPage.contextMenuActionButton.expandOptions();
    await expect(coursesCardPage.publishOptionDisabledButton.getLocator).toBeVisible();
  });

  test('#ID-118460 Добавить дубликат проекта в одной учебной программе', async ({ coursesCardPage, apiHelper }) => {
    const modalHeader = 'Найдены повторяющиеся задания';
    const modalText =
      'При сохранении курса были обнаружены задания, которые повторяются в учебных программах. Перед публикацией необходимо убрать повторы.';

    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);

    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const autotestsWeightsData = await apiHelper.systemAdmin.getAutotestWeights(taskData1.id);
    await apiHelper.systemAdmin.updateAutotestWeights([{ id: autotestsWeightsData[0].autotests[0].id, weight: 100 }], taskData1.id);

    const softSkillTypesData = await apiHelper.school21.getSoftSkillTypes();
    const softSkillTypeData = DataHelper.getRandomElement(softSkillTypesData);

    const settingsModel = new AdditionalAttributesRequest({ softSkillPercentage: [{ softSkillTypeId: softSkillTypeData.id, percentage: 100 }] });

    await apiHelper.businessAdmin.saveTaskAdditionalAttributes({
      ...settingsModel,
      taskId: taskData1.id,
    });

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const tooltipWarningMessage = `Задание ${projectData1.title} повторяется в учебных программах: ${studyProgramData.name}`;
    const toastWarningMessage = `Задание - ${projectData1.title} повторяется в : ${studyProgramData.name}`;
    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData1.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData1.id, [courseGoalModel]);

    const courseGoalModel2 = new CourseGoalRequest({ goalId: projectData1.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData2.id, DeadlineType.NO_DEADLINE, [courseGoalModel2]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData2.id, [courseGoalModel2]);

    const programCoursesData1: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData1.id };
    const programCoursesData2: S21StudyProgramCourseInput = { order: 1, globalCourseId: courseData2.id };

    const studyProgramModel = new StudyProgramRequest({
      studyProgramId: studyProgramData.id,
      studyProgramCourses: [programCoursesData1, programCoursesData2],
    });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await coursesCardPage.openPlanCoursesCard(courseData1.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectActionButton.chooseOption('Добавить существующий проект');
    await expect(coursesCardPage.addProjectsDrawer.addProjectsHeaderBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectsDrawer.searchProjectsFilterFiled.fill(projectData1.title);
    await expect(coursesCardPage.addProjectsDrawer.projectListItemBlock(projectData1.title).getLocator).toBeVisible();

    await coursesCardPage.addProjectsDrawer.projectListItemCheckbox(projectData1.title).click();
    await expect(coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.click();
    await expect(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.projectListItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.addProjectsDrawer.projectListTooltipBlock.getLocator).toContainText(tooltipWarningMessage);

    await coursesCardPage.addProjectsDrawer.addButton.click();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.coursesCardModal.headerBlock(modalHeader).getLocator).toBeVisible();
    await expect(coursesCardPage.coursesCardModal.textBlock(modalText).getLocator).toBeVisible();

    await coursesCardPage.coursesCardModal.closeButton.click();
    await expect(coursesCardPage.base.toastBlock(toastWarningMessage).getLocator).toBeVisible();

    await coursesCardPage.projectItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.projectItemTooltipBlock.getLocator.last()).toContainText(tooltipWarningMessage);

    await coursesCardPage.contextMenuActionButton.expandOptions();
    await expect(coursesCardPage.publishOptionDisabledButton.getLocator).toBeVisible();
  });

  test('#ID-118311 Добавить неконсистентный проект', async ({ coursesCardPage, apiHelper }) => {
    const modalHeader = 'Найдены повторяющиеся задания';
    const modalText =
      'При сохранении курса были обнаружены задания, которые повторяются в учебных программах. Перед публикацией необходимо убрать повторы.';

    const courseModel1 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData1 = await apiHelper.systemAdmin.saveCourseMeta(courseModel1);
    const studyProgramData1 = await apiHelper.s21StudyProgram.createStudyProgram();

    const programCoursesData1: S21StudyProgramCourseInput = { order: 0, globalCourseId: courseData1.id };
    const studyProgramModel1 = new StudyProgramRequest({ studyProgramId: studyProgramData1.id, studyProgramCourses: [programCoursesData1] });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel1);

    const taskModel = new TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const taskModel1 = new TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);

    const courseModel2 = new CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);

    const tooltipWarningMessage = `1. Неконсистентный проект.2. Задание ${projectData1.title} повторяется в учебных программах: ${studyProgramData.name}`;
    const tooltipWarningInDrawerMessage = `Задание ${projectData1.title} повторяется в учебных программах: ${studyProgramData.name}`;
    const toastWarningMessage = `Задание - ${projectData1.title} повторяется в : ${studyProgramData.name}`;
    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData1.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData1.id, [courseGoalModel]);

    const courseGoalModel2 = new CourseGoalRequest({ goalId: projectData1.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData2.id, DeadlineType.NO_DEADLINE, [courseGoalModel2]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData2.id, [courseGoalModel2]);

    const programCoursesData2: S21StudyProgramCourseInput = { order: 1, globalCourseId: courseData2.id };
    const studyProgramModel = new StudyProgramRequest({
      studyProgramId: studyProgramData.id,
      studyProgramCourses: [programCoursesData1, programCoursesData2],
    });
    await apiHelper.s21StudyProgram.saveStudyProgram(studyProgramModel);

    await coursesCardPage.openPlanCoursesCard(courseData1.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectActionButton.chooseOption('Добавить существующий проект');
    await expect(coursesCardPage.addProjectsDrawer.addProjectsHeaderBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectsDrawer.searchProjectsFilterFiled.fill(projectData1.title);
    await expect(coursesCardPage.addProjectsDrawer.projectListItemBlock(projectData1.title).getLocator).toBeVisible();

    await coursesCardPage.addProjectsDrawer.projectListItemCheckbox(projectData1.title).click();
    await expect(coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.checkForDuplicatesButton.click();
    await expect(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.projectListItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.addProjectsDrawer.projectListTooltipBlock.getLocator).toContainText(tooltipWarningInDrawerMessage);

    await coursesCardPage.addProjectsDrawer.addButton.click();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData1.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBlock(projectData1.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.coursesCardModal.headerBlock(modalHeader).getLocator).toBeVisible();
    await expect(coursesCardPage.coursesCardModal.textBlock(modalText).getLocator).toBeVisible();

    await coursesCardPage.coursesCardModal.closeButton.click();
    await expect(coursesCardPage.base.toastBlock(toastWarningMessage).getLocator).toBeVisible();

    await coursesCardPage.projectItemWarningBlock(projectData1.title).setFocus();
    await expect(coursesCardPage.projectItemTooltipBlock.getLocator.last()).toContainText(tooltipWarningMessage);

    await coursesCardPage.contextMenuActionButton.expandOptions();
    await expect(coursesCardPage.publishOptionDisabledButton.getLocator).toBeVisible();
  });
});
