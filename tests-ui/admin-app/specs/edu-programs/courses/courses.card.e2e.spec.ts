import { AUTH_DATA } from '../../../../../utils/data';
import { expect, test } from '../../../fixtures/employee.fixtures';

import { PluralHelper } from '../../../../../utils/helpers';
import { CourseType, DeadlineType } from '../../../../../utils/graphql/generated/schema.generated';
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

    await coursesCardPage.projectsItemDeleteIconButton(projectData1.title).click();
    await expect(coursesCardPage.modal.deleteProjectHeaderBlock.getLocator).toBeVisible();

    await coursesCardPage.modal.yesDeleteProjectButton.click();
    await expect(coursesCardPage.projectsItemBlock(projectData1.title).getLocator).toBeHidden();
    await expect(coursesCardPage.projectsItemBlock(projectData2.title).getLocator).toBeVisible();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();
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
    await expect.soft(coursesCardPage.projectsItemBlock(projectData.title).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.base.saveButton.getLocator).toBeEnabled();

    await coursesCardPage.base.saveButton.click();
    await expect(coursesCardPage.base.toastTitleBlock(toastMessage.add).getLocator).toBeVisible();
    await expect.soft(coursesCardPage.projectsCounterInfoBlock.getLocator).toHaveText(projectCountLabel(1));
  });
});
