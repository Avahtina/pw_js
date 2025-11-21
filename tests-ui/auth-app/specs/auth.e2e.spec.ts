/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { expect, test } from '../fixtures/auth.fixtures';

import { AUTH_DATA } from '../../../utils/data';
import { UserModel } from '../../../tests-api/model/request/system-admin/user.request';

test.describe('Авторизация', () => {
  test('#ID-88047 Войти под студентом', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(AUTH_DATA.STUDENT.USERNAME);
    await authPage.passwordField.fill(AUTH_DATA.STUDENT.PASSWORD);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(authPage.baseURL);
  });

  test('#ID-88053 Войти под сотрудником', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(AUTH_DATA.ADMIN.USERNAME);
    await authPage.passwordField.fill(AUTH_DATA.ADMIN.PASSWORD);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });

  test('#ID-88055 Восстановить пароль пользователю', async ({ authPage, apiHelper }) => {
    await apiHelper.keycloak.login(AUTH_DATA.ADMIN.USERNAME, AUTH_DATA.ADMIN.PASSWORD);

    const userModel = new UserModel({ deletedFunctionalRoles: [], newAndUpdatedFunctionalRoles: [] });
    const userData = await apiHelper.systemAdmin.saveUser(userModel);

    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.forgotYourPasswordLinkButton.click();
    await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
    await expect(authPage.sendLetterButton.getLocator).toBeDisabled();

    await authPage.usernameField.fill(userData.login);
    await expect(authPage.sendLetterButton.getLocator).toBeEnabled();

    await authPage.sendLetterButton.click();
    await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
    await expect(authPage.goBackToLoginPageButton.getLocator).toBeVisible();

    await authPage.goBackToLoginPageButton.click();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  });

  test('#ID-88057 Войти под сотрудником с временным паролем', async ({ authPage, apiHelper }) => {
    const token = await apiHelper.keycloak.login(AUTH_DATA.ADMIN.USERNAME, AUTH_DATA.ADMIN.PASSWORD);
    await authPage.setAuthCookieContext(token.getBody);

    const userModel = new UserModel({ deletedFunctionalRoles: [], newAndUpdatedFunctionalRoles: [] });
    const userData = await apiHelper.systemAdmin.saveUser(userModel);
    const tempPasswords = await apiHelper.user.setTemporaryPasswordsAndReturnPairs([userData.id]);

    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(tempPasswords[0].login!);
    await authPage.passwordField.fill(tempPasswords[0].password!);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });
});
