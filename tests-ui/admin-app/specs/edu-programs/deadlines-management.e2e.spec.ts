import { expect, test } from '../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../utils/data';

import { DeadlineHelper, DataHelper, GeneratorHelper } from '../../../../utils/helpers';
import * as Model from '../../../../tests-api/model/request';
import { CourseType, DeadlineType } from '../../../../utils/graphql/generated/schema.generated';

let taskModel: Model.TaskMetaRequest;
let courseGoalModel: Model.CourseGoalRequest;
let courseData: { courseId: string; name: string };

const deadlineTypeLabels: Record<DeadlineType, string> = {
  [DeadlineType.COURSE]: 'Курс',
  [DeadlineType.PROJECT]: 'Проект',
  [DeadlineType.NO_DEADLINE]: '',
};
const deadlineType = DataHelper.getRandomEnumValue(DeadlineType, [DeadlineType.NO_DEADLINE]);

test.describe('Администратор продукта → Учебные активности → Доступ к дедлайнам', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.ADMIN.USERNAME, AUTH_DATA.ADMIN.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    taskModel = new Model.TaskMetaRequest();
    const contentModel = new Model.TaskContentRequest();
    const taskData = await apiHelper.workshop.saveTask(taskModel, contentModel);

    const refs = await apiHelper.systemAdmin.getGitlabRepositoryTags(taskData.id);
    const ref = DataHelper.getRandomElement(refs);

    const images = await apiHelper.systemAdmin.getGitlabDockerImagesForAutoQA();
    const image = DataHelper.getRandomElement(images);

    const languages = await apiHelper.systemAdmin.getGitlabLanguagesToPublish(taskData.id, ref.release);
    await apiHelper.systemAdmin.publishGitlabContent(taskData.id, image.name, ref.release, languages);

    const moduleMetaModel = new Model.ModuleMetaRequest();
    const moduleLevelModel = new Model.ModuleLevelRequest();
    const projectData = await apiHelper.teacher.saveModule(moduleMetaModel, [moduleLevelModel]);

    const taskSet = DataHelper.getRandomElement(projectData.taskSets);
    const slot = DataHelper.getElementByProperty(taskSet.slots, 'isCheck', true);

    const taskInfoModel = new Model.TaskIntoSlotRequest({ taskId: taskData.id });
    const taskSetSlotModel = new Model.TaskSetSlotRequest({ tasks: [taskInfoModel], goalElementId: slot.goalElementId });
    const taskSetSlotsModel = new Model.TaskSetSlotsRequest({ taskSetId: taskSet.taskSetId, slots: [taskSetSlotModel] });
    await apiHelper.teacher.changeTaskSetSlots(taskSetSlotsModel);

    const courseModel = new Model.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    courseGoalModel = new Model.CourseGoalRequest({ goalId: projectData.id });
    await apiHelper.systemAdmin.saveGlobalCourse(courseData.courseId, deadlineType, [courseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(courseData.courseId, [courseGoalModel]);
  });

  test('#ID-66036 Удалить дедлайн', async ({ deadlinesManagementPage }) => {
    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.name);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    await deadlinesManagementPage.table.rowDeleteIconButton(courseData.name).click();
    await expect(deadlinesManagementPage.modal.deleteDeadlineHeaderBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.modal.yesDeleteDeadlineButton.click();
    await expect(deadlinesManagementPage.base.toastMessageBlock('Дедлайн удален').getLocator).toBeVisible();
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeHidden();
  });

  test('#ID-66551 Отфильтровать дедлайны', async ({ deadlinesManagementPage }) => {
    const otherDeadlineType = DataHelper.getRandomEnumValue(DeadlineType, [DeadlineType.NO_DEADLINE, deadlineType]);

    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.name);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterAdditionalButton.click();
    await expect(deadlinesManagementPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.entityTypeFilterSelect.chooseOption(deadlineTypeLabels[deadlineType]);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    await deadlinesManagementPage.entityTypeFilterSelect.chooseOption(deadlineTypeLabels[otherDeadlineType]);
    await expect(deadlinesManagementPage.table.emptyResultBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.entityTypeFilterSelect.chooseOption(deadlineTypeLabels[deadlineType]);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();
  });

  test.fail('#ID-66034 Изменить период выполнения [https://jira.21-school.ru/browse/PFE-615]', async ({ deadlinesManagementPage }) => {
    let completionDays = DeadlineHelper.getCourseDeadlineDays(courseGoalModel, [taskModel]);
    let shiftDays = DeadlineHelper.getDeadlineShiftDays(completionDays);

    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();
    await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeDisabled();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.name);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    let deadlineCells = await deadlinesManagementPage.table.rowValues(courseData.name).getAllCells();
    expect.soft(deadlineCells[0], 'Проверка колонки «Название»').toContain(courseData.name);
    expect.soft(deadlineCells[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabels[deadlineType]);
    expect.soft(deadlineCells[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays);
    expect.soft(deadlineCells[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays);

    completionDays = GeneratorHelper.rangeNumber(completionDays + 1, 100);
    shiftDays = DeadlineHelper.getDeadlineShiftDays(completionDays);

    await deadlinesManagementPage.table.rowCellBlock(courseData.name, '4').setFocus();
    await deadlinesManagementPage.table.rowCellActiveField(courseData.name).fill(String(completionDays));

    await deadlinesManagementPage.base.filterSearchBarField.setFocus();
    await expect(deadlinesManagementPage.base.saveButton.getLocator).toBeEnabled();

    await deadlinesManagementPage.base.saveButton.click();
    await expect(deadlinesManagementPage.modal.saveChangeHeaderBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.modal.yesSaveButton.click();
    await expect(deadlinesManagementPage.base.toastMessageBlock('Новый период выполнения сохранен').getLocator).toBeVisible();

    deadlineCells = await deadlinesManagementPage.table.rowValues(courseData.name).getAllCells();
    expect.soft(deadlineCells[0], 'Проверка колонки «Название»').toContain(courseData.name);
    expect.soft(deadlineCells[1], 'Проверка колонки «Тип»').toEqual(deadlineTypeLabels[deadlineType]);
    expect.soft(deadlineCells[2], 'Проверка колонки «Период выполнения»').toEqual(completionDays);
    expect.soft(deadlineCells[3], 'Проверка колонки «Дни продления»').toEqual(shiftDays);
  });
});
