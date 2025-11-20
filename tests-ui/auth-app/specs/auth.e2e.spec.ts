/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { expect, test } from '../fixtures/auth.fixtures';

import { AUTH_DATA } from '../../../utils/data';
import { UserModel } from '../../../tests-api/model/request/system-admin/user.request';

test.describe('Авторизация', () => {
  // test('#ID-88047 Войти под студентом', async ({ authPage }) => {
  //   await authPage.openAuth();
  //   await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  //
  //   await authPage.usernameField.fill(USERS.student1.username);
  //   await authPage.passwordField.fill(USERS.student1.password);
  //
  //   await authPage.loginButton.click();
  //   await expect(authPage.page).toHaveURL(authPage.baseURL);
  // });
  //
  // test('#ID-88052 Войти под ребенком', async ({ authPage }) => {
  //   await authPage.openAuth();
  //   await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  //
  //   await authPage.usernameField.fill(USERS.kid1.username);
  //   await authPage.passwordField.fill(USERS.kid1.password);
  //
  //   await authPage.loginButton.click();
  //   await expect(authPage.page).toHaveURL(`${authPage.baseURL}/start/`);
  // });

  test('#ID-88053 Войти под сотрудником', async ({ authPage, apiHelper }) => {
    const userModel = new UserModel({ deletedFunctionalRoles: [], newAndUpdatedFunctionalRoles: [] });
    await apiHelper.keycloak.login(AUTH_DATA.ADMIN.USERNAME, AUTH_DATA.ADMIN.PASSWORD);

    const userData = await apiHelper.systemAdmin.saveUser(userModel);
    const tempPasswords = await apiHelper.user.setTemporaryPasswordsAndReturnPairs([userData.id]);

    console.log(tempPasswords[0].login!, tempPasswords[0].password!);
    await apiHelper.keycloak.login(tempPasswords[0].login!, tempPasswords[0].password!);
    await apiHelper.keycloak.resetPassword(tempPasswords[0].login!, AUTH_DATA.DEFAULT_PASSWORD);

    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(tempPasswords[0].login!);
    await authPage.passwordField.fill(tempPasswords[0].password!);

    await authPage.loginButton.click();
    await expect(authPage.enterCodeHeaderBlock.getLocator).toBeVisible();

    await authPage.doneButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });

  // test('#ID-88055 Восстановить пароль пользователю', async ({ authPage }) => {
  //   await authPage.openAuth();
  //   await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  //
  //   await authPage.forgotYourPasswordLinkButton.click();
  //   await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
  //   await expect(authPage.sendLetterButton.getLocator).toBeDisabled();
  //
  //   await authPage.usernameField.fill(USERS.student1.username);
  //   await expect(authPage.sendLetterButton.getLocator).toBeEnabled();
  //
  //   await authPage.sendLetterButton.click();
  //   await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
  //   await expect(authPage.goBackToLoginPageButton.getLocator).toBeVisible();
  //
  //   await authPage.goBackToLoginPageButton.click();
  //   await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  // });
});
