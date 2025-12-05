import { expect, test } from '../fixtures/auth.fixtures';

import { AUTH_DATA } from '../../../utils/data';
import { UserModel } from '../../../tests-api/model/request';
import { ROLES } from '../../../utils/graphql/generated/schema.generated';
import { DataHelper, GeneratorHelper, OtpHelper } from '../../../utils/helpers';

test.describe('Авторизация', () => {
  test('#ID-88047 Войти под студентом', async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(AUTH_DATA.STUDENT.USERNAME);
    await authPage.passwordField.fill(AUTH_DATA.STUDENT.PASSWORD);

    await authPage.logInButton.click();
    await expect(authPage.page).toHaveURL(authPage.baseURL);
  });

  test('#ID-88053 Войти под сотрудником', async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    const roles = await apiHelper.school21.getAvailableFroleSetsWithRole(ROLES.BUSINESS_ADM);

    const role = DataHelper.getRandomElement(roles);
    const userFroleSets = [{ functionalRoleSetId: role.functionalRoleSetId, orgUnitId: role.orgUnitId }];

    const userModel = new UserModel({ userFroleSets: userFroleSets, newAndUpdatedFunctionalRoles: role.functionalRoles });
    const userData = await apiHelper.registerEmployee(userModel);

    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(userData.login);
    await authPage.passwordField.fill(userData.password);

    await authPage.logInButton.click();
    await expect(authPage.enterCodeHeaderBlock.getLocator).toBeVisible();

    await authPage.otpField.fill(userData.otpCode);
    await authPage.loginButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });

  test('#ID-88055 Восстановить пароль пользователю', async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);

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
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    const roles = await apiHelper.school21.getAvailableFroleSetsWithRole(ROLES.BUSINESS_ADM);

    const role = DataHelper.getRandomElement(roles);
    const userFroleSets = [{ functionalRoleSetId: role.functionalRoleSetId, orgUnitId: role.orgUnitId }];

    const userModel = new UserModel({ userFroleSets: userFroleSets, newAndUpdatedFunctionalRoles: role.functionalRoles });
    const userData = await apiHelper.registerEmployee(userModel, false);

    await authPage.openAuth();
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    await authPage.usernameField.fill(userData.login);
    await authPage.passwordField.fill(userData.password);

    await authPage.logInButton.click();
    await expect(authPage.restoreYourPasswordHeaderBlock.getLocator).toBeVisible();

    const newPassword = GeneratorHelper.password();
    await authPage.newPasswordField.fill(newPassword);
    await authPage.confirmPasswordField.fill(newPassword);

    await authPage.nextButton.click();
    await expect(authPage.firstStepHeaderBlock.getLocator).toBeVisible();

    await authPage.nextStepButton.click();
    await expect(authPage.secondStepHeaderBlock.getLocator).toBeVisible();

    await authPage.showCodeButton.click();
    const otpSecret = (await authPage.otpCode.getText()).trim();
    const otpCode = OtpHelper.generateCode(otpSecret);

    await authPage.nextStepButton.click();
    await expect(authPage.thirdStepHeaderBlock.getLocator).toBeVisible();

    await authPage.totpField.fill(otpCode);
    await authPage.doneButton.click();
    await expect(authPage.page).toHaveURL(`${authPage.baseURL}/admin/`);
  });

  // eslint-disable-next-line playwright/expect-expect
  test('#ID-XXX Пример кейса для захода под новым пользователем', async ({ authPage, apiHelper }) => {
    await apiHelper.login(AUTH_DATA.PRODUCT_ADM.USERNAME, AUTH_DATA.PRODUCT_ADM.PASSWORD);
    const roles = await apiHelper.school21.getAvailableFroleSetsWithRole(ROLES.BUSINESS_ADM);

    const role = DataHelper.getRandomElement(roles);
    const userFroleSets = [{ functionalRoleSetId: role.functionalRoleSetId, orgUnitId: role.orgUnitId }];

    const userModel = new UserModel({ userFroleSets: userFroleSets, newAndUpdatedFunctionalRoles: role.functionalRoles });
    const userData = await apiHelper.registerEmployee(userModel);

    const employeeContext = await apiHelper.login(userData.login, userData.password, userData.otpCode);
    await authPage.setAuthCookieContext(employeeContext);

    await authPage.openAuth();
  });
});
