import { expect, test } from '../../fixtures/auth.fixtures';
import { USERS } from '../../../../utils/data';

test.describe('Авторизация', () => {
  test('#ID-88047 Войти под студентом', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(USERS.student1.username);
    await authPage.passwordField.fill(USERS.student1.password);

    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(authPage.baseURL);
  });
});
