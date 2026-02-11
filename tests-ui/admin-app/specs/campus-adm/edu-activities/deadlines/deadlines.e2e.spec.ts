import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../../../utils/data';

import { DateEnum } from '../../../../../../utils/enums';
import * as Models from '../../../../../../tests-api/model/request';
import { CommonHelper, DataHelper, DeadlineHelper, GeneratorHelper } from '../../../../../../utils/helpers';
import { CourseType, DeadlineType, ROLES } from '../../../../../../utils/graphql/generated/schema.generated';

let localCourseModel: Models.LocalCourseRequest;
let localCourseGoalModel: Models.LocalCourseGoalRequest;

let globalCourseData: { id: string; title: string };
let globalCourseGoalModel: Models.CourseGoalRequest;

let userData: { userId: string; login: string };
let stageGroupData: { id: string; name: string; stage: number; studentNumber: number; classSubjects: { id: string }[] };
let goalData: { task: { id: string; model: Models.TaskMetaRequest }; project: { id: string; title: string } };

const toastMessage = 'Дедлайн перенесён';
const deadlineType = { COURSE: 'Курс', PROJECT: 'Проект' };
const deadlineStatus = { OPEN: 'Предстоит', SHIFTED: 'Перенесён' };

test.describe('Администратор кампуса → Учебные активности → Дедлайны', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);

    const taskModel = new Models.TaskMetaRequest();
    const taskData = await apiHelper.createGitLabTask(taskModel);
    const projectData = await apiHelper.createProject([taskData.id]);
    goalData = { task: { id: taskData.id, model: taskModel }, project: { id: projectData.id, title: projectData.title } };

    globalCourseGoalModel = new Models.CourseGoalRequest({ goalId: goalData.project.id });
    const globalCourseModel = new Models.CourseMetaRequest({ courseType: CourseType.INTENSIVE });
    globalCourseData = await apiHelper.systemAdmin.saveCourseMeta(globalCourseModel);

    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);

    const stageGroupsData = await apiHelper.businessAdmin.getStageGroups();
    const filterStageGroupsData = stageGroupsData.filter(
      (stage) => stage.studentNumber > 0 && stage.studentNumber <= 20 && stage.classSubjects.length > 0,
    );
    stageGroupData = DataHelper.getRandomElement(filterStageGroupsData);

    localCourseGoalModel = new Models.LocalCourseGoalRequest({ goalId: goalData.project.id });
    localCourseModel = new Models.LocalCourseRequest({
      globalCourseId: globalCourseData.id,
      localCourseGoals: [localCourseGoalModel],
      assignedEntityId: stageGroupData.classSubjects[0].id,
    });

    const usersData = await apiHelper.businessAdmin.getUsers(ROLES.STUDENT, stageGroupData.id);
    userData = DataHelper.getRandomElement(usersData);
  });

  test.fail(
    '#ID-118332 Выбор из списка. Перенести дедлайн на курс [https://jira.21-school.ru/browse/PFE-757]',
    async ({ deadlinesPage, apiHelper }) => {
      await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
      await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
      await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

      await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
      const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
      await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

      const pairs = [{ project: globalCourseGoalModel, task: goalData.task.model }];
      const completionDays = DeadlineHelper.getCourseDeadlineDays(pairs);

      const deadlineDate = new Date(localCourseModel.startDate);
      deadlineDate.setDate(deadlineDate.getDate() + completionDays);
      deadlineDate.setHours(deadlineDate.getHours() + 3); // Для перевода в часовую зону «МСК»
      const deadlineDateFormat = CommonHelper.getDateInFormat(deadlineDate, DateEnum.ddMMyyyyHHmm);

      const newDeadlineDate = GeneratorHelper.date({ day: 8 });
      const shiftDays = GeneratorHelper.rangeNumber(1, 999).toString();

      const newDeadlineDateFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.ddMMyyyyHHmm);
      const newDeadlineDateDateFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.ddMMyyyy);
      const newDeadlineDateTimeFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.hhMM);

      await deadlinesPage.openDeadlines();
      await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

      await deadlinesPage.base.filterSearchBarField.fill(userData.login);
      await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(globalCourseData.title).getLocator).toBeVisible();

      let deadlineCells = await deadlinesPage.table.rowValues(globalCourseData.title).getAllCells();
      expect.soft(deadlineCells[1], 'Проверка колонки «Статус»').toEqual(deadlineStatus.OPEN);
      expect.soft(deadlineCells[2], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(deadlineCells[3], 'Проверка колонки «Класс»').toContain(stageGroupData.name);
      expect.soft(deadlineCells[4], 'Проверка колонки «Название»').toEqual(globalCourseData.title);
      expect.soft(deadlineCells[5], 'Проверка колонки «Тип»').toEqual(deadlineType.COURSE);
      expect.soft(deadlineCells[6], 'Проверка колонки «Дедлайн студента»').toContain(deadlineDateFormat);
      expect.soft(deadlineCells[7], 'Проверка колонки «Дедлайн по умолчанию»').toContain(deadlineDateFormat);

      await deadlinesPage.table.rowCellCheckbox(globalCourseData.title).click();
      await expect(deadlinesPage.footerShiftButton.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.footerCountInfoBlock.getLocator).toHaveText('1');

      await deadlinesPage.footerShiftButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.shiftDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.studentCountBlock.getLocator).toHaveText('1');
      await expect.soft(deadlinesPage.shiftDeadlineModal.acceptButton.getLocator).toBeDisabled();

      await deadlinesPage.shiftDeadlineModal.newDeadlineDateField.fill(newDeadlineDateDateFormat);
      await deadlinesPage.shiftDeadlineModal.newDeadlineTimeField.fill(newDeadlineDateTimeFormat);
      await deadlinesPage.shiftDeadlineModal.shiftDaysField.fill(shiftDays);

      await deadlinesPage.shiftDeadlineModal.acceptButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.doYouWantToMoveDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.shiftDaysCountBlock.getLocator).toHaveText(shiftDays);

      const studentCells = await deadlinesPage.shiftDeadlineModal.studentRowValuesBlock(userData.login).getAllCells();
      expect.soft(studentCells[0], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(studentCells[1], 'Проверка колонки «До»').toEqual(deadlineDateFormat);
      expect.soft(studentCells[2], 'Проверка колонки «После»').toEqual(newDeadlineDateFormat);

      await deadlinesPage.shiftDeadlineModal.yesShiftButton.click();
      await expect(deadlinesPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(globalCourseData.title).getLocator).toBeVisible();

      deadlineCells = await deadlinesPage.table.rowValues(globalCourseData.title).getAllCells();
      expect.soft(deadlineCells[1], 'Проверка колонки «Статус»').toEqual(deadlineStatus.SHIFTED);
      expect.soft(deadlineCells[2], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(deadlineCells[3], 'Проверка колонки «Класс»').toContain(stageGroupData.name);
      expect.soft(deadlineCells[4], 'Проверка колонки «Название»').toEqual(globalCourseData.title);
      expect.soft(deadlineCells[5], 'Проверка колонки «Тип»').toEqual(deadlineType.COURSE);
      expect.soft(deadlineCells[6], 'Проверка колонки «Дедлайн студента»').toContain(newDeadlineDateFormat);
      expect.soft(deadlineCells[7], 'Проверка колонки «Дедлайн по умолчанию»').toContain(deadlineDateFormat);
    },
  );

  test.fail(
    '#ID-118333 Выбор из списка. Перенести дедлайн на проект [https://jira.21-school.ru/browse/PFE-760]',
    async ({ deadlinesPage, apiHelper }) => {
      await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
      await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.PROJECT, [globalCourseGoalModel]);
      await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

      await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
      const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
      await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

      const completionDays = DeadlineHelper.getProjectDeadlineDays(globalCourseGoalModel, goalData.task.model);
      const deadlineDate = new Date(localCourseModel.startDate);

      deadlineDate.setDate(deadlineDate.getDate() + completionDays);
      deadlineDate.setHours(deadlineDate.getHours() + 3); // Для перевода в часовую зону «МСК»
      const deadlineDateFormat = CommonHelper.getDateInFormat(deadlineDate, DateEnum.ddMMyyyyHHmm);

      const newDeadlineDate = GeneratorHelper.date({ day: 4 });
      const shiftDays = GeneratorHelper.rangeNumber(1, 999).toString();

      const newDeadlineDateFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.ddMMyyyyHHmm);
      const newDeadlineDateDateFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.ddMMyyyy);
      const newDeadlineDateTimeFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.hhMM);

      await deadlinesPage.openDeadlines();
      await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

      await deadlinesPage.base.filterSearchBarField.fill(userData.login);
      await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(goalData.project.title).getLocator).toBeVisible();

      let deadlineCells = await deadlinesPage.table.rowValues(goalData.project.title).getAllCells();
      expect.soft(deadlineCells[1], 'Проверка колонки «Статус»').toEqual(deadlineStatus.OPEN);
      expect.soft(deadlineCells[2], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(deadlineCells[3], 'Проверка колонки «Класс»').toContain(stageGroupData.name);
      expect.soft(deadlineCells[4], 'Проверка колонки «Название»').toEqual(goalData.project.title);
      expect.soft(deadlineCells[5], 'Проверка колонки «Тип»').toEqual(deadlineType.PROJECT);
      expect.soft(deadlineCells[6], 'Проверка колонки «Дедлайн студента»').toContain(deadlineDateFormat);
      expect.soft(deadlineCells[7], 'Проверка колонки «Дедлайн по умолчанию»').toContain(deadlineDateFormat);

      await deadlinesPage.table.rowCellCheckbox(goalData.project.title).click();
      await expect(deadlinesPage.footerShiftButton.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.footerCountInfoBlock.getLocator).toHaveText('1');

      await deadlinesPage.footerShiftButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.shiftDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.studentCountBlock.getLocator).toHaveText('1');
      await expect.soft(deadlinesPage.shiftDeadlineModal.acceptButton.getLocator).toBeDisabled();

      await deadlinesPage.shiftDeadlineModal.newDeadlineDateField.fill(newDeadlineDateDateFormat);
      await deadlinesPage.shiftDeadlineModal.newDeadlineTimeField.fill(newDeadlineDateTimeFormat);
      await deadlinesPage.shiftDeadlineModal.shiftDaysField.fill(shiftDays);

      await deadlinesPage.shiftDeadlineModal.acceptButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.doYouWantToMoveDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.shiftDaysCountBlock.getLocator).toHaveText(shiftDays);

      const studentCells = await deadlinesPage.shiftDeadlineModal.studentRowValuesBlock(userData.login).getAllCells();
      expect.soft(studentCells[0], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(studentCells[1], 'Проверка колонки «До»').toEqual(deadlineDateFormat);
      expect.soft(studentCells[2], 'Проверка колонки «После»').toEqual(newDeadlineDateFormat);

      await deadlinesPage.shiftDeadlineModal.yesShiftButton.click();
      await expect(deadlinesPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(goalData.project.title).getLocator).toBeVisible();

      deadlineCells = await deadlinesPage.table.rowValues(goalData.project.title).getAllCells();
      expect.soft(deadlineCells[1], 'Проверка колонки «Статус»').toEqual(deadlineStatus.SHIFTED);
      expect.soft(deadlineCells[2], 'Проверка колонки «Участник»').toEqual(userData.login);
      expect.soft(deadlineCells[3], 'Проверка колонки «Класс»').toContain(stageGroupData.name);
      expect.soft(deadlineCells[4], 'Проверка колонки «Название»').toEqual(goalData.project.title);
      expect.soft(deadlineCells[5], 'Проверка колонки «Тип»').toEqual(deadlineType.PROJECT);
      expect.soft(deadlineCells[6], 'Проверка колонки «Дедлайн студента»').toContain(newDeadlineDateFormat);
      expect.soft(deadlineCells[7], 'Проверка колонки «Дедлайн по умолчанию»').toContain(deadlineDateFormat);
    },
  );

  test.fail(
    '#ID-118318 Выбор из списка. Перенести дедлайны на класс [https://jira.21-school.ru/browse/PFE-757]',
    async ({ deadlinesPage, apiHelper }) => {
      await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
      await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
      await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

      await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
      const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
      await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

      const newDeadlineDate = GeneratorHelper.date({ day: 16 });
      const shiftDays = GeneratorHelper.rangeNumber(1, 999).toString();

      const newDeadlineDateDateFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.ddMMyyyy);
      const newDeadlineDateTimeFormat = CommonHelper.getDateInFormat(newDeadlineDate, DateEnum.hhMM);

      await deadlinesPage.openDeadlines();
      await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

      await deadlinesPage.base.filterSearchBarField.fill(globalCourseData.title);
      await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

      await deadlinesPage.selectAllCheckbox.click();
      await expect(deadlinesPage.footerShiftButton.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.footerCountInfoBlock.getLocator).toHaveText(stageGroupData.studentNumber.toString());

      await deadlinesPage.footerShiftButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.shiftDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.studentCountBlock.getLocator).toHaveText(stageGroupData.studentNumber.toString());

      await deadlinesPage.shiftDeadlineModal.newDeadlineDateField.fill(newDeadlineDateDateFormat);
      await deadlinesPage.shiftDeadlineModal.newDeadlineTimeField.fill(newDeadlineDateTimeFormat);
      await deadlinesPage.shiftDeadlineModal.shiftDaysField.fill(shiftDays);

      await deadlinesPage.shiftDeadlineModal.acceptButton.click();
      await expect(deadlinesPage.shiftDeadlineModal.doYouWantToMoveDeadlineHeaderBlock.getLocator).toBeVisible();
      await expect.soft(deadlinesPage.shiftDeadlineModal.shiftDaysCountBlock.getLocator).toHaveText(shiftDays);

      await deadlinesPage.shiftDeadlineModal.yesShiftButton.click();
      await expect(deadlinesPage.base.toastBlock(toastMessage).getLocator).toBeVisible();
      await expect(deadlinesPage.table.rowBlock(globalCourseData.title).getLocator).toBeVisible();
    },
  );

  test('#ID-118314 Выбор из списка. Найти запись в списке', async ({ deadlinesPage, apiHelper }) => {
    const notExistCourseName = CommonHelper.getUnique(GeneratorHelper.productName());

    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.PROJECT, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    await deadlinesPage.openDeadlines();
    await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(goalData.project.title);
    await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(globalCourseData.title);
    await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(userData.login);
    await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
    await expect(deadlinesPage.table.rowBlock(goalData.project.title).getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(notExistCourseName);
    await expect(deadlinesPage.base.emptyResultBlock.getLocator).toBeVisible();
  });

  test('#ID-111252 Выбор из списка. Отфильтровать записи', async ({ deadlinesPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    const pairs = [{ project: globalCourseGoalModel, task: goalData.task.model }];
    const completionDays = DeadlineHelper.getCourseDeadlineDays(pairs);

    const deadlineDate = new Date(localCourseModel.startDate);
    const stageData = await apiHelper.businessAdmin.getStageById(stageGroupData.stage.toString());

    deadlineDate.setDate(deadlineDate.getDate() + completionDays - GeneratorHelper.rangeNumber(1, 4));
    const deadlineDateFrom = CommonHelper.getDateInFormat(deadlineDate, DateEnum.ddMMyyyy);

    deadlineDate.setDate(deadlineDate.getDate() + completionDays + GeneratorHelper.rangeNumber(1, 4));
    const deadlineDateTo = CommonHelper.getDateInFormat(deadlineDate, DateEnum.ddMMyyyy);

    await deadlinesPage.openDeadlines();
    await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(globalCourseData.title);
    await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.base.filterAdditionalButton.click();
    await expect(deadlinesPage.base.filterAdditionalContainerBlock.getLocator).toBeVisible();

    await deadlinesPage.statusFilterSelect.chooseOption(deadlineStatus.OPEN);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.entityTypeFilterSelect.chooseOption(deadlineType.COURSE);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.deadlineFromFilterField.fill(deadlineDateFrom);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.deadlineToFilterField.fill(deadlineDateTo);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.stageFilterSelect.chooseOption(stageData.name);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.stageGroupFilterSelect.chooseOption(stageGroupData.name);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.defaultDateFromFilterField.fill(deadlineDateFrom);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.defaultDateToFilterField.fill(deadlineDateTo);
    await expect(deadlinesPage.table.rowBlock(userData.login).getLocator).toBeVisible();

    await deadlinesPage.base.filterResetButton.click();
    await expect(deadlinesPage.base.filterActiveIconBlock.getLocator).toBeHidden();
  });

  test('#ID-118447 Выбор из списка. Перейти в профиль студента', async ({ deadlinesPage, profilePage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await apiHelper.systemAdmin.saveGlobalCourse(globalCourseData.id, DeadlineType.COURSE, [globalCourseGoalModel]);
    await apiHelper.systemAdmin.publishGlobalCourse(globalCourseData.id, [globalCourseGoalModel]);

    await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    const localCourseData = await apiHelper.course.saveLocalCourse(localCourseModel);
    await apiHelper.course.publishLocalCourseById(localCourseData.localCourseId);

    await deadlinesPage.openDeadlines();
    await expect(deadlinesPage.deadlinesHeader.getLocator).toBeVisible();

    await deadlinesPage.base.filterSearchBarField.fill(userData.login);
    await expect(deadlinesPage.base.progressBarBlock.getLocator).toBeVisible();
    await expect(deadlinesPage.table.rowBlock(globalCourseData.title).getLocator).toBeVisible();

    await deadlinesPage.table.rowCellButton(globalCourseData.title, userData.login).click();
    await expect(profilePage.profileHeaderBlock(userData.login).getLocator).toBeVisible();
  });
});
