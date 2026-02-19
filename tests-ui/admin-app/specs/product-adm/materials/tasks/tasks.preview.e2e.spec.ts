/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { test, expect } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import { ModuleExecutionType } from '@utils/graphql/generated/schema.generated';
import { TaskContentRequest, TaskMetaRequest } from '@api/model/request';

test.describe('Администратор продукта → Материалы → Задания → Предпросмотр задания', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118245 Отображение формы при наличие опубликованного задания', async ({ tasksPreviewPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();
    const gitData = await apiHelper.systemAdmin.getGitlabMasterProjectLink(taskData.id);

    await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
    await expect(tasksPreviewPage.taskBlock.getLocator, 'Наличие блока «Задание»').toBeVisible();

    await expect.soft(tasksPreviewPage.gitProjectBlock.getLocator, 'Наличие блока «Публичный GIT-проект»').toBeVisible();
    await expect.soft(tasksPreviewPage.gitProjectLinkBlock.getLocator, 'Наличие «Ссылки на публичный GIT-проект»').toHaveText(gitData.httpsLink);

    await expect.soft(tasksPreviewPage.navigationBlock.getLocator, 'Наличие блока «Навигация»').toBeVisible();
    await expect.soft(tasksPreviewPage.additionalMaterialsBlock.getLocator, 'Наличие блока «Дополнительные материалы»').toBeVisible();
  });

  test('#ID-118244 Отображение формы при отсутствие опубликованного задания', async ({ tasksPreviewPage, apiHelper }) => {
    const contentModel = new TaskContentRequest();
    const taskModel = new TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });
    const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });

    await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
    await expect(tasksPreviewPage.base.pageHeaderBlock(taskData.title).getLocator, 'Наличие заголовка задания').toBeVisible();
    await expect(tasksPreviewPage.base.emptyResultTitleBlock.getLocator, 'Наличие заглушки').toHaveText('Задание еще не создано');
  });

  test('#ID-118249 Открыть публичный GIT-проект', async ({ tasksPreviewPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();
    const gitData = await apiHelper.systemAdmin.getGitlabMasterProjectLink(taskData.id);

    await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
    await expect(tasksPreviewPage.gitProjectBlock.getLocator, 'Наличие блока «Публичный GIT-проект»').toBeVisible();

    const [newPage] = await Promise.all([
      tasksPreviewPage.page.context().waitForEvent('page'),
      tasksPreviewPage.gitProjectOpenInGitLabButton.click(),
    ]);
    await expect(newPage, 'Переход в проект GitLab').toHaveURL(new RegExp(gitData.httpsLink.toString()));
  });

  test('#ID-118248 Скопировать ссылку на публичный GIT-проект', async ({ tasksPreviewPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();
    const gitData = await apiHelper.systemAdmin.getGitlabMasterProjectLink(taskData.id);

    await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
    await expect(tasksPreviewPage.gitProjectBlock.getLocator, 'Наличие блока «Публичный GIT-проект»').toBeVisible();

    await tasksPreviewPage.gitProjectCopyButton.click();
    await expect(tasksPreviewPage.base.toastBlock('Скопировано в буфер обмена').getLocator).toBeVisible();

    const copiedText = await tasksPreviewPage.page.evaluate(() => navigator.clipboard.readText());
    expect(copiedText, `Скопированная ссылка содержит ${gitData.httpsLink}`).toEqual(gitData.sshLink);
  });

  test.fail(
    '#ID-118459 Перейти в GitLab при отсутствие опубликованного задания [https://jira.21-school.ru/browse/PFE-832]',
    async ({ tasksPreviewPage, apiHelper }) => {
      const contentModel = new TaskContentRequest();
      const taskModel = new TaskMetaRequest({ taskExecutionType: ModuleExecutionType.INDIVIDUAL });

      const taskData = await apiHelper.workshop.saveTask({ taskMeta: taskModel, content: contentModel });
      const gitData = await apiHelper.systemAdmin.getGitlabMasterProjectLink(taskData.id);

      await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
      await expect(tasksPreviewPage.base.pageHeaderBlock(taskData.title).getLocator, 'Наличие заголовка задания').toBeVisible();

      await tasksPreviewPage.goToGitLabLinkButton.click();
      await expect(tasksPreviewPage.page, 'Переход в проект GitLab').toHaveURL(new RegExp(gitData.httpsLink));
    },
  );
});
