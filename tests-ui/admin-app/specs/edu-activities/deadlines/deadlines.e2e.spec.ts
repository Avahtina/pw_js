import { expect, test } from '../../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../../utils/data';

import * as Models from '../../../../../tests-api/model/request';
import { CourseType, DeadlineType, ROLES } from '../../../../../utils/graphql/generated/schema.generated';
import { DataHelper } from '../../../../../utils/helpers';

let localCourseModel: Models.LocalCourseRequest;
let globalCourseData: { id: string; title: string };

let globalCourseGoalModels: Models.CourseGoalRequest[];
let userData: { userId: string; login: string };
let stageGroupData: { id: string; name: string; studentNumber: number; classSubjects: { id: string }[] };

let data1: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };
let data2: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };

// const toastMessage = { set: 'Дедлайн перенесён' };

test.describe('Администратор продукта → Учебные активности → Дедлайны', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);

    const taskModel1 = new Models.TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);
    data1 = { task: { id: taskData1.id, model: taskModel1 }, project: { id: projectData1.id, title: projectData1.title } };

    const taskModel2 = new Models.TaskMetaRequest();
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    const projectData2 = await apiHelper.createProject([taskData2.id]);
    data2 = { task: { id: taskData2.id, model: taskModel2 }, project: { id: projectData2.id, title: projectData2.title } };

    globalCourseGoalModels = [data1.project.id, data2.project.id].map((id) => new Models.CourseGoalRequest({ goalId: id }));
    const globalCourseModel = new Models.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    globalCourseData = await apiHelper.systemAdmin.saveCourseMeta(globalCourseModel);

    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const stageGroupsData = await apiHelper.businessAdmin.getStageGroups();
    const filterStageGroupsData = stageGroupsData.filter((data) => data.studentNumber > 0 && data.classSubjects.length > 0);
    stageGroupData = DataHelper.getRandomElement(filterStageGroupsData);

    const localCourseGoalModels = [data1.project.id, data2.project.id].map((id) => new Models.LocalCourseGoalRequest({ goalId: id }));
    localCourseModel = new Models.LocalCourseRequest({
      globalCourseId: globalCourseData.id,
      localCourseGoals: localCourseGoalModels,
      assignedEntityId: stageGroupData.classSubjects[0].id,
    });

    const usersData = await apiHelper.businessAdmin.getUsers(ROLES.STUDENT, stageGroupData.id);
    userData = DataHelper.getRandomElement(usersData);
  });

  test('#ID-118316 Продлить дедлайн на курс', async ({ deadlinesPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, globalCourseGoalModels);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, globalCourseGoalModels);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    await deadlinesPage.openDeadlines();
    await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(userData.login);
    await expect(deadlinesPage.table.rowBlock(globalCourseData.title).getLocator).toBeVisible();

    const deadlineCells = await deadlinesPage.table.rowValues(globalCourseData.title).getAllCells();
    expect.soft(deadlineCells[0], 'Проверка колонки «Статус»').toEqual('Предстоит');
    expect.soft(deadlineCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(deadlineCells[2], 'Проверка колонки «Класс»').toContain(stageGroupData.name);
    expect.soft(deadlineCells[3], 'Проверка колонки «Название»').toEqual(globalCourseData.title);
    expect.soft(deadlineCells[4], 'Проверка колонки «Тип»').toEqual('Курс');
    expect.soft(deadlineCells[5], 'Проверка колонки «Дедлайн студента»').toEqual('Курс');
    expect.soft(deadlineCells[6], 'Проверка колонки «Дедлайн по умолчанию»').toEqual('Курс');
  });
});
