import { AUTH_DATA } from '../../../../../utils/data';
import { expect, test } from '../../../fixtures/employee.fixtures';

import { GeneratorHelper, PluralHelper } from '../../../../../utils/helpers';
import { CourseType, DeadlineType, TaskCheckEnum } from '../../../../../utils/graphql/generated/schema.generated';
import { CourseGoalRequest, CourseMetaRequest, TaskMetaRequest } from '../../../../../tests-api/model/request';

let courseData: { id: string; title: string };

const toastMessage = { add: 'Курс сохранен', publish: 'Курс опубликован' };
const projectCountLabel = (count: number): string => PluralHelper.getProjectLabel(count);

test.describe('Администратор продукта → Образовательные программы → Курсы → Страница курса', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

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
    await expect(coursesCardPage.modal.deleteProjectHeaderBlock.getLocator).toBeVisible();

    await coursesCardPage.modal.yesDeleteProjectButton.click();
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

    await coursesCardPage.addProjectButton.chooseOption('Добавить существующий проект');
    await expect(coursesCardPage.addProjectsDrawer.addProjectsHeaderBlock.getLocator).toBeVisible();
    await expect.soft(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeDisabled();

    await coursesCardPage.addProjectsDrawer.searchProjectsFilterFiled.fill(projectData.title);
    await expect(coursesCardPage.addProjectsDrawer.projectListItemBlock(projectData.title).getLocator).toBeVisible();

    await coursesCardPage.addProjectsDrawer.projectListItemCheckbox(projectData.title).click();
    await expect(coursesCardPage.addProjectsDrawer.addButton.getLocator).toBeEnabled();

    await coursesCardPage.addProjectsDrawer.addButton.click();
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
  });

  test('#ID-44715 Отредактировать период проекта', async ({ coursesCardPage, apiHelper }) => {
    const taskModel = new TaskMetaRequest({ checkType: TaskCheckEnum.AUTO_CHECK });
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    const courseGoalModel = new CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.NO_DEADLINE, [courseGoalModel]);

    await coursesCardPage.openPlanCoursesCard(courseData.id);
    await expect(coursesCardPage.courseNameHeaderBlock.getLocator).toHaveText(courseData.title);
    await expect.soft(coursesCardPage.projectItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeDisabled();

    await coursesCardPage.projectItemPeriodDropdown(projectData.title).chooseOption('Выключены');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemNoPeriodsTextBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodDropdown(projectData.title).chooseOption('Только регистрация');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodDropdown(projectData.title).chooseOption('Включены');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeVisible();

    await coursesCardPage.base.toastCloseButton(toastMessage.add).click();
    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeHidden();

    await coursesCardPage.projectItemPeriodDropdown(projectData.title).chooseOption('Начало выполнения и длительность');
    await coursesCardPage.base.saveButton.click();

    await expect(coursesCardPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemSignUpFromBlock(projectData.title).getLocator).toBeHidden();
    await expect.soft(coursesCardPage.projectItemBeginFromBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemProjectHoursBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectItemCheckFromBlock(projectData.title).getLocator).toBeHidden();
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
});
