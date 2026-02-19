/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { test, expect } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import { ModuleExecutionType } from '@utils/graphql/generated/schema.generated';
import { TaskContentRequest, TaskMetaRequest } from '@api/model/request';

test.describe('Администратор продукта → Материалы → Задания → Предпросмотр чек-листа', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118254 Отображение формы при наличие опубликованного задания', async ({ tasksChecklistPreviewPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();
    const checkListData = await apiHelper.sc21BaTaskCheck.getLatestChecklistForTask(taskData.id);
    const sectionListData = checkListData.sectionList;

    await tasksChecklistPreviewPage.openMaterialsTaskChecklistPreview(taskData.id);
    await expect(tasksChecklistPreviewPage.aboutBlock.getLocator, 'Наличие блока «About»').toBeVisible();

    await expect.soft(tasksChecklistPreviewPage.aboutIntroductionBlock.getLocator, 'Наличие блока «About: Introduction»').toBeVisible();
    await expect.soft(tasksChecklistPreviewPage.aboutGuidelinesBlock.getLocator, 'Наличие блока «About: Guidelines»').toBeVisible();
    await expect.soft(tasksChecklistPreviewPage.feedbackBlock.getLocator, 'Наличие блока «Feedback»').toBeVisible();

    await expect.soft(tasksChecklistPreviewPage.sectionHeaderBlock(sectionListData[0].name).getLocator, 'Наличие блока «Section 1»').toBeVisible();
    await expect.soft(tasksChecklistPreviewPage.sectionHeaderBlock(sectionListData[1].name).getLocator, 'Наличие блока «Section 2»').toBeVisible();
  });

  test('#ID-118253 Отображение формы при отсутствие опубликованного задания', async ({ tasksChecklistPreviewPage, apiHelper }) => {
    const contentModel = new TaskContentRequest();
    const taskModel = new TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksChecklistPreviewPage.openMaterialsTaskChecklistPreview(taskData.id);
    await expect(tasksChecklistPreviewPage.base.pageHeaderBlock(taskData.title).getLocator, 'Наличие заголовка задания').toBeVisible();
    await expect(tasksChecklistPreviewPage.base.emptyResultTitleBlock.getLocator, 'Наличие заглушки').toHaveText('Чек-лист еще не создан');
  });

  test('#ID-118457 Перейти в форму создания чек-листа при отсутствие в задание', async ({
    tasksChecklistPreviewPage,
    tasksChecklistPage,
    apiHelper,
  }) => {
    const contentModel = new TaskContentRequest();
    const taskModel = new TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksChecklistPreviewPage.openMaterialsTaskChecklistPreview(taskData.id);
    await expect(tasksChecklistPreviewPage.base.pageHeaderBlock(taskData.title).getLocator, 'Наличие заголовка задания').toBeVisible();

    await tasksChecklistPreviewPage.createCheckListButton.click();
    await expect(tasksChecklistPage.addCheckListFromTaskHeaderBlock(taskData.title).getLocator, 'Переход в форму создания чек-листа').toBeVisible();
  });

  test('#ID-118458 Перейти в GitLab при отсутствие чек-листа в задание', async ({ tasksChecklistPreviewPage, apiHelper }) => {
    const contentModel = new TaskContentRequest();
    const taskModel = new TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });

    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });
    const { httpsLink } = await apiHelper.systemAdmin.getGitlabMasterProjectLink(taskData.id);

    await tasksChecklistPreviewPage.openMaterialsTaskChecklistPreview(taskData.id);
    await expect(tasksChecklistPreviewPage.base.pageHeaderBlock(taskData.title).getLocator, 'Наличие заголовка задания').toBeVisible();

    await tasksChecklistPreviewPage.goToGitLabLinkButton.click();
    await expect(tasksChecklistPreviewPage.page, 'Переход в проект GitLab').toHaveURL(new RegExp(httpsLink));
  });
});
