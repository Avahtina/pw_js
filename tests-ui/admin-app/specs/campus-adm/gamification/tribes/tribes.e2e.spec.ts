/* eslint-disable playwright/no-conditional-in-test */
import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

test.describe('Администратор кампуса → Геймификация → Трайбы', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);
  });
});
test('#ID-111544 Создать трайб', async ({ tribesPage }) => {
  await tribesPage.openTribes();

  await expect(tribesPage.tribesHeaderBlock.getLocator).toBeVisible();
});
