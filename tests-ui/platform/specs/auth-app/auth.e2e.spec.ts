import { expect, test } from '../../fixtures/auth.fixtures';

import { USERS } from '../../../../utils/data';
import { OtpHelper } from '../../../../utils/helpers';

test.describe('Авторизация', () => {
  test('#ID-88047 Войти под студентом', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(USERS.student1.username);
    await authPage.passwordField.fill(USERS.student1.password);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(authPage.baseURL);
  });

  test('#ID-88052 Войти под ребенком', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(USERS.kid1.username);
    await authPage.passwordField.fill(USERS.kid1.password);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/start/`);
  });

  test('#ID-88053 Войти под сотрудником', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(USERS.admin.username);
    await authPage.passwordField.fill(USERS.admin.password);

    await authPage.loginButton.click();
    await expect(authPage.enterCodeHeaderBlock.getLocator).toBeVisible();

    const otpSecret = OtpHelper.generateCode(USERS.admin.otpSecret);
    await authPage.otpField.fill(otpSecret);

    await authPage.doneButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });

  test('#ID-88055 Восстановить пароль пользователю', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.forgotYourPasswordLinkButton.click();
    await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
    await expect(authPage.sendLetterButton.getLocator).toBeDisabled();

    await authPage.usernameField.fill(USERS.student1.username);
    await expect(authPage.sendLetterButton.getLocator).toBeEnabled();

    await authPage.sendLetterButton.click();
    await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();
    await expect(authPage.goBackToLoginPageButton.getLocator).toBeVisible();

    await authPage.goBackToLoginPageButton.click();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
  });

  test.only('#ID-XXXX API', async ({ authPage, apiHelper }) => {
    await authPage.openAuth();
    await authPage.usernameField.fill(USERS.admin.username);
    await authPage.passwordField.fill(USERS.admin.password);
    await authPage.loginButton.click();

    await authPage.otpField.fill(OtpHelper.generateCode(USERS.admin.otpSecret));
    await authPage.doneButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);

    await apiHelper.user.useCookiesFromBrowser(authPage.context, {
      'x-edu-org-unit-id': '96098f4b-5708-4c42-a62c-6893419169b3',
      'x-edu-product-id': '96098f4b-5708-4c42-a62c-6893419169b3',
    });

    const userData = await apiHelper.user.getCurrentUser({});
    console.log(userData.getBody.user?.getCurrentUser.id);

    await authPage.openAuth();
  });
});
