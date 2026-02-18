import { expect, test } from '../../../../fixtures/employee.fixtures';
import { AUTH_DATA } from '../../../../../../utils/data';

test.describe('Администратор продукта → Материалы → Задания → Предпросмотр задания', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const programAdminContext = await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    await authPage.setAuthCookieContext(programAdminContext);
  });

  test('#ID-118254 Отображение формы при наличие опубликованного задания', async ({ tasksPreviewPage, apiHelper }) => {
    const taskData = await apiHelper.createGitLabTask();

    await tasksPreviewPage.openMaterialsTaskPreview(taskData.id);
    await expect(tasksPreviewPage.publicGitProjectBlock.getLocator).toBeVisible();
  });
});
