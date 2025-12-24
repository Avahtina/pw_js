import { expect, test } from '../../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../../utils/data';

import * as Models from '../../../../../tests-api/model/request';
import { DeadlineHelper, GeneratorHelper } from '../../../../../utils/helpers';
import { CourseType, DeadlineType } from '../../../../../utils/graphql/generated/schema.generated';

let courseGoalModels: Models.CourseGoalRequest[];
let courseData: { id: string; title: string };
let data1: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };
let data2: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };

const toastMessage = { delete: 'Дедлайн удален', update: 'Новый период выполнения сохранен' };

test.describe('Администратор продукта → Учебные активности → Управление дедлайнами', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const taskModel1 = new Models.TaskMetaRequest();
    const taskData1 = await apiHelper.createGitLabTask(taskModel1);
    const projectData1 = await apiHelper.createProject([taskData1.id]);
    data1 = { task: { id: taskData1.id, model: taskModel1 }, project: { id: projectData1.id, title: projectData1.title } };

    const taskModel2 = new Models.TaskMetaRequest();
    const taskData2 = await apiHelper.createGitLabTask(taskModel2);
    const projectData2 = await apiHelper.createProject([taskData2.id]);
    data2 = { task: { id: taskData2.id, model: taskModel2 }, project: { id: projectData2.id, title: projectData2.title } };

    courseGoalModels = [data1.project.id, data2.project.id].map((id) => new Models.CourseGoalRequest({ goalId: id }));
    const courseModel = new Models.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);
  });

  test('#ID-66036 Удалить дедлайн на курс', async ({ deadlinesManagementPage, apiHelper }) => {
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.COURSE, courseGoalModels);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, courseGoalModels);

    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.title);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.title).getLocator).toBeVisible();

    await deadlinesManagementPage.table.rowDeleteIconButton(courseData.title).click();
    await expect(deadlinesManagementPage.modal.deleteDeadlineHeaderBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.modal.yesDeleteDeadlineButton.click();
    await expect(deadlinesManagementPage.base.toastTitleBlock(toastMessage.delete).getLocator).toBeVisible();
    await expect(deadlinesManagementPage.table.rowBlock(courseData.title).getLocator).toBeHidden();
  });

  test.fail('#ID-88246 Удалить дедлайн на проект [https://jira.21-school.ru/browse/PFE-618]', async ({ deadlinesManagementPage, apiHelper }) => {
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.PROJECT, courseGoalModels);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, courseGoalModels);

    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.title);
    await expect(deadlinesManagementPage.table.rowBlock(data1.project.title).getLocator).toBeVisible();
    await expect(deadlinesManagementPage.table.rowBlock(data2.project.title).getLocator).toBeVisible();

    await deadlinesManagementPage.table.rowDeleteIconButton(data1.project.title).click();
    await expect(deadlinesManagementPage.modal.deleteDeadlineHeaderBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.modal.yesDeleteDeadlineButton.click();
    await expect(deadlinesManagementPage.base.toastMessageBlock(toastMessage.delete).getLocator).toBeVisible();
    await expect(deadlinesManagementPage.table.rowBlock(data1.project.title).getLocator).toBeHidden();
    await expect(deadlinesManagementPage.table.rowBlock(data2.project.title).getLocator).toBeVisible();
  });

  test.fail('#ID-66551 Отфильтровать дедлайны [https://jira.21-school.ru/browse/PFE-618]', async ({ deadlinesManagementPage, apiHelper }) => {
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, DeadlineType.COURSE, courseGoalModels);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, courseGoalModels);

    const courseModel2 = new Models.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    const courseData2 = await apiHelper.systemAdmin.saveCourseMeta(courseModel2);
    await apiHelper.systemAdmin.saveGlobalCourse(courseData2.id, DeadlineType.PROJECT, courseGoalModels);

    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(data1.project.title);
    await expect(deadlinesManagementPage.table.rowBlock(data1.project.title).getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterAdditionalButton.click();
    await expect(deadlinesManagementPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.entityTypeFilterSelect.chooseOption(DeadlineHelper.getTypeLabel(DeadlineType.COURSE));
    await expect(deadlinesManagementPage.base.emptyResultBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.title);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.title).getLocator).toBeVisible();
  });

  test.fail(
    '#ID-66034 Изменить период выполнения проекта [https://jira.21-school.ru/browse/PFE-618]',
    async ({ deadlinesManagementPage, apiHelper }) => {
      let completionDays1 = DeadlineHelper.getProjectDeadlineDays(courseGoalModels[0], data1.task.model);
      let shiftDays1 = DeadlineHelper.getDeadlineShiftDays(completionDays1);

      const completionDays2 = DeadlineHelper.getProjectDeadlineDays(courseGoalModels[1], data2.task.model);
      const shiftDays2 = DeadlineHelper.getDeadlineShiftDays(completionDays1);

      const deadlineType = DeadlineType.PROJECT;
      const deadlineTypeLabel = DeadlineHelper.getTypeLabel(deadlineType);

      await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, deadlineType, courseGoalModels);
      await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, courseGoalModels);

      await deadlinesManagementPage.openDeadlinesManagement();
      await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();
      await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeDisabled();

      await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.title);
      await expect(deadlinesManagementPage.table.rowBlock(data1.project.title).getLocator).toBeVisible();
      await expect(deadlinesManagementPage.table.rowBlock(data2.project.title).getLocator).toBeVisible();

      let deadlineCells1 = await deadlinesManagementPage.table.rowValues(data1.project.title).getAllCells();
      expect.soft(deadlineCells1[0], 'Проверка колонки «Название»').toContain(data1.project.title);
      expect.soft(deadlineCells1[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells1[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays1.toString());
      expect.soft(deadlineCells1[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays1.toString());

      let deadlineCells2 = await deadlinesManagementPage.table.rowValues(data2.project.title).getAllCells();
      expect.soft(deadlineCells2[0], 'Проверка колонки «Название»').toContain(data2.project.title);
      expect.soft(deadlineCells2[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells2[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays2.toString());
      expect.soft(deadlineCells2[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays2.toString());

      await deadlinesManagementPage.table.rowCellBlock(data1.project.title, String(completionDays1)).setFocus();
      completionDays1 = GeneratorHelper.rangeNumber(completionDays1 + 1, 100);
      shiftDays1 = DeadlineHelper.getDeadlineShiftDays(completionDays1);

      await deadlinesManagementPage.table.rowCellActiveField(data1.project.title).fill(String(completionDays1));
      await deadlinesManagementPage.base.filterSearchBarField.setFocus();
      await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeEnabled();

      await deadlinesManagementPage.base.saveButton.click();
      await expect(deadlinesManagementPage.modal.saveChangeHeaderBlock.getLocator).toBeVisible();

      await deadlinesManagementPage.modal.yesSaveButton.click();
      await expect(deadlinesManagementPage.base.toastMessageBlock(toastMessage.update).getLocator).toBeVisible();

      deadlineCells1 = await deadlinesManagementPage.table.rowValues(data1.project.title).getAllCells();
      expect.soft(deadlineCells1[0], 'Проверка колонки «Название»').toContain(data1.project.title);
      expect.soft(deadlineCells1[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells1[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays1.toString());
      expect.soft(deadlineCells1[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays1.toString());

      deadlineCells2 = await deadlinesManagementPage.table.rowValues(data2.project.title).getAllCells();
      expect.soft(deadlineCells2[0], 'Проверка колонки «Название»').toContain(data2.project.title);
      expect.soft(deadlineCells2[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells2[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays2.toString());
      expect.soft(deadlineCells2[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays2.toString());
    },
  );

  test.fail(
    '#ID-88247 Изменить период выполнения курса [https://jira.21-school.ru/browse/PFE-618]',
    async ({ deadlinesManagementPage, apiHelper }) => {
      const pairs = [
        { project: courseGoalModels[0], task: data1.task.model },
        { project: courseGoalModels[1], task: data2.task.model },
      ];
      let completionDays = DeadlineHelper.getCourseDeadlineDays(pairs);
      let shiftDays = DeadlineHelper.getDeadlineShiftDays(completionDays);

      const deadlineType = DeadlineType.COURSE;
      const deadlineTypeLabel = DeadlineHelper.getTypeLabel(deadlineType);

      await apiHelper.systemAdmin.saveGlobalCourse(courseData.id, deadlineType, courseGoalModels);
      await apiHelper.systemAdmin.publishGlobalCourse(courseData.id, courseGoalModels);

      await deadlinesManagementPage.openDeadlinesManagement();
      await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();
      await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeDisabled();

      await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.title);
      await expect(deadlinesManagementPage.table.rowBlock(courseData.title).getLocator).toBeVisible();

      let deadlineCells = await deadlinesManagementPage.table.rowValues(courseData.title).getAllCells();
      expect.soft(deadlineCells[0], 'Проверка колонки «Название»').toContain(courseData.title);
      expect.soft(deadlineCells[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays.toString());
      expect.soft(deadlineCells[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays.toString());

      await deadlinesManagementPage.table.rowCellBlock(data1.project.title, String(completionDays)).setFocus();
      completionDays = GeneratorHelper.rangeNumber(completionDays + 1, 100);
      shiftDays = DeadlineHelper.getDeadlineShiftDays(completionDays);

      await deadlinesManagementPage.table.rowCellActiveField(data1.project.title).fill(String(completionDays));
      await deadlinesManagementPage.base.filterSearchBarField.setFocus();
      await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeEnabled();

      await deadlinesManagementPage.base.saveButton.click();
      await expect(deadlinesManagementPage.modal.saveChangeHeaderBlock.getLocator).toBeVisible();

      await deadlinesManagementPage.modal.yesSaveButton.click();
      await expect(deadlinesManagementPage.base.toastMessageBlock(toastMessage.update).getLocator).toBeVisible();

      deadlineCells = await deadlinesManagementPage.table.rowValues(courseData.title).getAllCells();
      expect.soft(deadlineCells[0], 'Проверка колонки «Название»').toContain(courseData.title);
      expect.soft(deadlineCells[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabel);
      expect.soft(deadlineCells[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays.toString());
      expect.soft(deadlineCells[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays.toString());
    },
  );
});
