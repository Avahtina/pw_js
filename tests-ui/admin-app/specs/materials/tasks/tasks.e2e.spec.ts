import { expect, test } from '../../../fixtures/employee.fixtures';
import { AUTH_DATA, PROJECT_TYPE, TASK_SOLUTION_TYPE } from '../../../../../utils/data';

import * as Model from '../../../../../tests-api/model/request';

const toastMessage = { add: 'Задание сохранено' };

test.describe('Администратор продукта → Материалы → Задания', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118221 Новое задание. Создать новое задание типа «Индивидуальный проект»', async ({ tasksPage, tasksSetPage }) => {
    const tagModel = new Model.ContentTagRequest();
    const taskModel = new Model.TaskMetaRequest();

    await tasksPage.openMaterialsTasks();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.createTaskButton.click();
    await expect(tasksSetPage.createTaskHeaderBlock.getLocator).toBeVisible();

    await tasksSetPage.titleField.fill(taskModel.title);
    await tasksSetPage.tagsDropdown.fillAndChooseOption(tagModel.tagName);
    await tasksSetPage.projectTypeDropdown.chooseOption(PROJECT_TYPE.INDIVIDUAL);
    await tasksSetPage.taskSolutionTypeDropdown.chooseOption(TASK_SOLUTION_TYPE.GITLAB);

    await tasksSetPage.createTaskButton.click();
    await expect(tasksSetPage.base.toastBlock(toastMessage.add).getLocator).toBeVisible();

    await expect.soft(tasksSetPage.base.pageHeaderBlock(taskModel.title).getLocator).toBeVisible();
    await expect.soft(tasksSetPage.titleField.getLocator).toHaveValue(taskModel.title);
    await expect.soft(tasksSetPage.tagsDropdown.getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksSetPage.projectTypeDropdown.getLocator).toHaveText(PROJECT_TYPE.INDIVIDUAL);
    await expect.soft(tasksSetPage.taskSolutionTypeDropdown.getLocator).toHaveText(TASK_SOLUTION_TYPE.GITLAB);
    await expect.soft(tasksSetPage.masterGitFooterErrorBlock.getLocator).toHaveText('Задание не опубликовано');

    await tasksSetPage.breadcrumbTasksButton.click();
    await expect(tasksPage.taskHeaderBlock.getLocator).toBeVisible();

    await tasksPage.base.filterSearchBarField.fill(taskModel.title);
    await expect(tasksPage.taskCardBlock(taskModel.title).getLocator).toBeVisible();

    await expect.soft(tasksPage.taskCardTitleBlock(taskModel.title).getLocator).toHaveText(taskModel.title);
    await expect.soft(tasksPage.taskCardTagsBlock(taskModel.title).getLocator).toHaveText(tagModel.tagName);
    await expect.soft(tasksPage.taskCardXpBlock(taskModel.title).getLocator).toHaveText('100 XP');
  });
});
