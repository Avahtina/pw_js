import { expect, test } from '@ui/admin-app/fixtures/employee.fixtures';
import { AUTH_DATA } from '@utils/data';

import { DataHelper, GeneratorHelper } from '@utils/helpers';
import { ROLES } from '@utils/graphql/generated/schema.generated';

test.describe('Администратор кампуса → Геймификация → Награждение', () => {
  test.beforeEach(async ({ authPage, apiHelper }) => {
    const campusAdminContext = await apiHelper.login(AUTH_DATA.CAMPUS_ADM.USERNAME, AUTH_DATA.CAMPUS_ADM.PASSWORD);
    await authPage.setAuthCookieContext(campusAdminContext);
  });

  test('#ID-118471 Найти запись', async ({ awardsPage, apiHelper }) => {
    const notExistName = GeneratorHelper.productName();
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(notExistName);
    await expect(awardsPage.base.emptyResultTitleBlock.getLocator).toBeVisible();
  });

  test('#ID-118476 Перейти в профиль участника', async ({ awardsPage, profilePage, apiHelper }) => {
    const usersData = await apiHelper.businessAdmin.getUsers({ filterRoles: [ROLES.STUDENT] });
    const userData = DataHelper.getRandomElement(usersData);

    await awardsPage.openGamificationAwards();
    await expect(awardsPage.awardsHeaderBlock.getLocator).toBeVisible();
    await expect(awardsPage.base.filterSearchBarField.getLocator).toBeVisible();

    await awardsPage.base.filterSearchBarField.fill(userData.login);
    await expect(awardsPage.studentItemBlock(userData.login).getLocator).toBeVisible();

    await awardsPage.studentItemLoginButton(userData.login).click();
    await expect(profilePage.profileHeaderBlock(userData.login).getLocator).toBeVisible();
  });
});
