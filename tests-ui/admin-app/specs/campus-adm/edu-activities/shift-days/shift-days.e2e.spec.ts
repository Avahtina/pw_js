import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import * as Models from '../../../../../../tests-api/model/request';
import { CommonHelper, DataHelper, GeneratorHelper } from '@utils/helpers';
import { CourseType, DeadlineType, ROLES } from '@utils/graphql/generated/schema.generated';

let globalCourseData: { id: string; title: string };
let globalCourseGoalModel: Models.CourseGoalRequest;
let localCourseModel: Models.LocalCourseRequest;

let userData: { userId: string; login: string; studentRoles: { id: string }[] };
let stageGroupData: { id: string; name: string; stage: number; studentNumber: number; classSubjects: { id: string }[] };

const toastMessage = 'Дни продления изменены';

// TODO В следствие реализации хелпера для добавления студента:
//  1) Поправить проверку колонки «Статус»;
//  2) Добавить проверку фильтра по статусу студента.
test.describe('Администратор кампуса → Учебные активности → Дни продления дедлайна', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);

    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);

    globalCourseGoalModel = new Models.CourseGoalRequest({ goalId: projectData.id });
    const globalCourseModel = new Models.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    globalCourseData = await apiHelper.systemAdmin.saveCourseMeta(globalCourseModel);

    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const stageGroupsData = await apiHelper.businessAdmin.getStageGroups();
    const filterStageGroupsData = stageGroupsData.filter(
      (stage) => stage.studentNumber > 0 && stage.studentNumber <= 20 && stage.classSubjects.length > 0,
    );
    stageGroupData = DataHelper.getRandomElement(filterStageGroupsData);

    const localCourseGoalModel = new Models.LocalCourseGoalRequest({ goalId: projectData.id });
    localCourseModel = new Models.LocalCourseRequest({
      globalCourseId: globalCourseData.id,
      localCourseGoals: [localCourseGoalModel],
      assignedEntityId: stageGroupData.classSubjects[0].id,
    });

    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT], filterStageGroups: [stageGroupData.id] });
    userData = DataHelper.getRandomElement(usersData);
  });

  test.fail('#ID-74878 Выбор из списка. Начислить дни продления [https://jira.21-school.ru/browse/PFE-834]', async ({ shiftDaysPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    const daysShiftModel = new Models.StudentsDaysShiftRequest({ studentId: userData.studentRoles[0].id });
    await apiHelper.systemAdmin.updateStudentDeadlineAvailableDays([daysShiftModel]);

    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());
    const shiftDays = GeneratorHelper.rangeNumber(daysShiftModel.availableDays, 999).toString();
    const totalShiftDays = String(daysShiftModel.availableDays + Number(shiftDays));

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    let shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(daysShiftModel.availableDays.toString());
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();

    await shiftDaysPage.table.rowCellCheckbox(userData.login).click();
    await expect(shiftDaysPage.footerBlock.getLocator).toBeVisible();
    await expect.soft(shiftDaysPage.footerCountInfoBlock.getLocator).toHaveText('1');

    await shiftDaysPage.footerEditShiftDaysButton.click();
    await expect(shiftDaysPage.shiftDaysModal.changeShiftDaysHeaderBlock.getLocator).toBeVisible();
    await expect.soft(shiftDaysPage.shiftDaysModal.studentCountBlock.getLocator).toHaveText('1');
    await expect.soft(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeDisabled();

    await shiftDaysPage.shiftDaysModal.shiftDaysField.fill(shiftDays);
    await expect(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeEnabled();

    await shiftDaysPage.shiftDaysModal.acceptButton.click();
    await expect(shiftDaysPage.shiftDaysModal.doYouWantToChangeShiftDaysHeaderBlock.getLocator).toBeVisible();

    const studentCells = await shiftDaysPage.shiftDaysModal.studentRowValuesBlock(userData.login).getAllCells();
    expect.soft(studentCells[0], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(studentCells[1], 'Проверка колонки «До»').toEqual(daysShiftModel.availableDays.toString());
    expect.soft(studentCells[2], 'Проверка колонки «После»').toEqual(totalShiftDays);

    await shiftDaysPage.shiftDaysModal.yesChangeButton.click();
    await expect(shiftDaysPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
    await expect(shiftDaysPage.table.rowCellBlock(userData.login, totalShiftDays).getLocator).toBeVisible();

    shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(totalShiftDays);
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();
  });

  test.fail('#ID-74581 Выбор из списка. Списать дни продления [https://jira.21-school.ru/browse/PFE-834]', async ({ shiftDaysPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    const daysShiftModel = new Models.StudentsDaysShiftRequest({ studentId: userData.studentRoles[0].id });
    await apiHelper.systemAdmin.updateStudentDeadlineAvailableDays([daysShiftModel]);

    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());
    const shiftDays = GeneratorHelper.rangeNumber(1, daysShiftModel.availableDays).toString();
    const currentShiftDays = String(daysShiftModel.availableDays - Number(shiftDays));

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    let shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(daysShiftModel.availableDays.toString());
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();

    await shiftDaysPage.table.rowCellCheckbox(userData.login).click();
    await expect(shiftDaysPage.footerBlock.getLocator).toBeVisible();
    await expect.soft(shiftDaysPage.footerCountInfoBlock.getLocator).toHaveText('1');

    await shiftDaysPage.footerEditShiftDaysButton.click();
    await expect(shiftDaysPage.shiftDaysModal.changeShiftDaysHeaderBlock.getLocator).toBeVisible();

    await shiftDaysPage.shiftDaysModal.writeOffDaysTabButton.click();
    await expect(shiftDaysPage.shiftDaysModal.studentCountBlock.getLocator).toHaveText('1');
    await expect.soft(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeDisabled();

    await shiftDaysPage.shiftDaysModal.shiftDaysField.fill(shiftDays);
    await expect(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeEnabled();

    await shiftDaysPage.shiftDaysModal.acceptButton.click();
    await expect(shiftDaysPage.shiftDaysModal.doYouWantToChangeShiftDaysHeaderBlock.getLocator).toBeVisible();

    const studentCells = await shiftDaysPage.shiftDaysModal.studentRowValuesBlock(userData.login).getAllCells();
    expect.soft(studentCells[0], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(studentCells[1], 'Проверка колонки «До»').toEqual(daysShiftModel.availableDays.toString());
    expect.soft(studentCells[2], 'Проверка колонки «После»').toEqual(currentShiftDays);

    await shiftDaysPage.shiftDaysModal.yesChangeButton.click();
    await expect(shiftDaysPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
    await expect(shiftDaysPage.table.rowCellBlock(userData.login, currentShiftDays).getLocator).toBeVisible();

    shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(currentShiftDays);
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();
  });

  test.fail(
    '#ID-118415 Выбор из списка. Списать больше дней продления чем есть у студента [https://jira.21-school.ru/browse/PFE-834]',
    async ({ shiftDaysPage, apiHelper }) => {
      await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
      await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
      await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

      await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
      const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
      await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

      const daysShiftModel = new Models.StudentsDaysShiftRequest({ studentId: userData.studentRoles[0].id });
      await apiHelper.systemAdmin.updateStudentDeadlineAvailableDays([daysShiftModel]);
      const shiftDays = String(daysShiftModel.availableDays + 1);

      await shiftDaysPage.openShiftDays();
      await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

      await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
      await expect(shiftDaysPage.table.rowCellBlock(userData.login, daysShiftModel.availableDays.toString()).getLocator).toBeVisible();

      await shiftDaysPage.table.rowCellCheckbox(userData.login).click();
      await expect(shiftDaysPage.footerBlock.getLocator).toBeVisible();

      await shiftDaysPage.footerEditShiftDaysButton.click();
      await expect(shiftDaysPage.shiftDaysModal.changeShiftDaysHeaderBlock.getLocator).toBeVisible();

      await shiftDaysPage.shiftDaysModal.writeOffDaysTabButton.click();
      await expect(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeVisible();

      await shiftDaysPage.shiftDaysModal.shiftDaysField.fill(shiftDays);
      await expect(shiftDaysPage.shiftDaysModal.acceptButton.getLocator).toBeEnabled();

      await shiftDaysPage.shiftDaysModal.acceptButton.click();
      await expect(shiftDaysPage.shiftDaysModal.doYouWantToChangeShiftDaysHeaderBlock.getLocator).toBeVisible();

      const studentCells = await shiftDaysPage.shiftDaysModal.studentRowValuesBlock(userData.login).getAllCells();
      expect.soft(studentCells[0], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(studentCells[1], 'Проверка колонки «До»').toEqual(daysShiftModel.availableDays.toString());
      expect.soft(studentCells[2], 'Проверка колонки «После»').toEqual('0');

      await shiftDaysPage.shiftDaysModal.yesChangeButton.click();
      await expect(shiftDaysPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
      await expect(shiftDaysPage.table.rowCellBlock(userData.login, '0').getLocator).toBeVisible();
    },
  );

  test.fail('#ID-74920 Выбор из списка. Изменить дни продления [https://jira.21-school.ru/browse/PFE-834]', async ({ shiftDaysPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    const daysShiftModel = new Models.StudentsDaysShiftRequest({ studentId: userData.studentRoles[0].id });
    await apiHelper.systemAdmin.updateStudentDeadlineAvailableDays([daysShiftModel]);

    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());
    const newShiftDays = GeneratorHelper.rangeNumber(1, 999).toString();
    const currentShiftDays = daysShiftModel.availableDays.toString();

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    let shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(currentShiftDays);
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();

    await shiftDaysPage.table.rowCellBlock(userData.login, currentShiftDays).setFocus();
    await shiftDaysPage.table.rowCellTextBoxField(userData.login).fill(newShiftDays);

    await shiftDaysPage.base.filterSearchBarField.setFocus();
    await expect(shiftDaysPage.base.saveButton.getLocator).toBeEnabled();

    await shiftDaysPage.base.saveButton.click();
    await expect(shiftDaysPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
    await expect(shiftDaysPage.table.rowCellBlock(userData.login, newShiftDays).getLocator).toBeVisible();

    shiftDaysCells = await shiftDaysPage.table.rowValues(userData.login).getAllCells();
    expect.soft(shiftDaysCells[1], 'Проверка колонки «Участник»').toEqual(userData.login);
    expect.soft(shiftDaysCells[2], 'Проверка колонки «Количество дней продления»').toContain(newShiftDays);
    expect.soft(shiftDaysCells[3], 'Проверка колонки «Параллель»').toEqual(stageData.name);
    expect.soft(shiftDaysCells[4], 'Проверка колонки «Класс»').toEqual(stageGroupData.name);
    expect.soft(shiftDaysCells[5], 'Проверка колонки «Статус»').toBeTruthy();
  });

  test('#ID-118306 Выбор из списка. Найти запись в списке', async ({ shiftDaysPage, apiHelper }) => {
    const notExistLogin = CommonHelper.getUnique(GeneratorHelper.productName());

    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.PROJECT, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(notExistLogin);
    await expect(shiftDaysPage.base.emptyResultBlock.getLocator).toBeVisible();
  });

  test('#ID-73498 Выбор из списка. Отфильтровать записи', async ({ shiftDaysPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());

    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await shiftDaysPage.base.filterAdditionalButton.click();
    await expect(shiftDaysPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await shiftDaysPage.stageFilterSelect.chooseOption(stageData.name);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await shiftDaysPage.stageGroupFilterSelect.chooseOption(stageGroupData.name);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await shiftDaysPage.base.filterResetButton.click();
    await expect(shiftDaysPage.base.filterActiveIconBlock.getLocator).toBeHidden();
  });

  test('#ID-118448 Выбор из списка. Перейти в профиль студента', async ({ shiftDaysPage, profilePage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);
    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());

    const daysShiftModel = new Models.StudentsDaysShiftRequest({ studentId: userData.studentRoles[0].id });
    await apiHelper.systemAdmin.updateStudentDeadlineAvailableDays([daysShiftModel]);

    await shiftDaysPage.openShiftDays();
    await expect(shiftDaysPage.deadlineShiftDaysHeader.getLocator).toBeVisible();

    await shiftDaysPage.base.filterSearchBarField.fill(userData.login);
    await expect(shiftDaysPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await shiftDaysPage.table.rowCellButton(stageData.name, userData.login).click();
    await expect(profilePage.profileHeaderBlock(userData.login).getLocator).toBeVisible();
  });
});
