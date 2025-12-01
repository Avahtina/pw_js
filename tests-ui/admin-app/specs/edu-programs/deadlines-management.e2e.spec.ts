import { expect, test } from '../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../utils/data';

import * as Model from '../../../../tests-api/model/request';
import { CourseType, DeadlineType } from '../../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper } from '../../../../utils/helpers';

let courseData: { courseId: string; name: string };

const deadlineTypeLabels: Record<DeadlineType, string> = {
  [DeadlineType.COURSE]: 'Курс',
  [DeadlineType.PROJECT]: 'Проект',
  [DeadlineType.NO_DEADLINE]: 'Без дедлайна',
};
const deadlineType = DataHelper.getRandomEnumValue(DeadlineType, [DeadlineType.NO_DEADLINE]);

test.describe('Администратор продукта → Учебные активности → Доступ к дедлайнам', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.ADMIN.USERNAME, AUTH_DATA.ADMIN.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);

    const courseModel = new Model.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    courseData = await apiHelper.systemAdmin.saveCourseMeta(courseModel);

    const courseGoalModel = new Model.CourseGoalRequest({ goalId: '21392' });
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
    await deadlinesManagementPage.openDeadlinesManagement();
    await expect(deadlinesManagementPage.deadlinesManagementHeader.getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(courseData.name);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterAdditionalButton.click();
    await expect(deadlinesManagementPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await deadlinesManagementPage.entityTypeFilterSelect.chooseOption(deadlineTypeLabels[deadlineType]);
    await expect(deadlinesManagementPage.table.rowBlock(courseData.name).getLocator).toBeVisible();

    await deadlinesManagementPage.base.filterSearchBarField.fill(GeneratorHelper.words(3));
    // TODO Доделать завтра
  });
});
