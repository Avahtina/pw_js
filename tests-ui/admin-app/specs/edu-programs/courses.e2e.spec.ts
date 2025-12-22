import { expect, test } from '../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../utils/data';

// import * as Models from '../../../../tests-api/model/request';

// let data1: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };
// let data2: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };

test.describe('Администратор продукта → Образовательные программы → Курсы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
    //
    // const taskModel1 = new Models.TaskMetaRequest();
    // const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    // const projectData1 = await apiHelper.createProject([taskData1.id]);
    // data1 = { task: { id: taskData1.id, model: taskModel1 }, project: { id: projectData1.id, title: projectData1.title } };
    //
    // const taskModel2 = new Models.TaskMetaRequest();
    // const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    // const projectData2 = await apiHelper.createProject([taskData2.id]);
    // data2 = { task: { id: taskData2.id, model: taskModel2 }, project: { id: projectData2.id, title: projectData2.title } };
  });

  test('#ID-44630 Создать курс в формате «Интенсив»', async ({ coursesPage, coursesCreatePage }) => {
    await coursesPage.openPlanCourses();
    await expect(coursesPage.coursesHeader.getLocator).toBeVisible();

    await coursesPage.createCourseButton.click();
    await expect(coursesCreatePage.newCourseHeader.getLocator).toBeVisible();
  });
});
