import * as gqlModels from '../../../tests-api/gql-shemas/models';
import { test, expect } from '../fixtures/auth.fixtures';
import { USERS } from '../../../utils/enums/auth-data';
import * as gqlTypes from '../../../tests-api/gql-shemas/generated/graphql-types';
import { OtpHelper } from '../../../utils/helpers';

test.describe('Авторизация', () => {
  test.beforeEach(async ({ authPage }) => {
    await authPage.openAuth();
    await expect(authPage.usernameField.getLocator).toBeVisible();
  });

  test('проверка отображения', async ({ authPage }) => {
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
    await authPage.usernameField.fill(USERS.admin.username);
    await authPage.passwordField.fill(USERS.admin.password);
    await authPage.loginButton.click();
  });

  test('проверка отображения 2 -delete', async ({ authPage }) => {
    await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();
    await authPage.usernameField.fill(USERS.admin.username);
    await authPage.passwordField.fill(USERS.admin.password);
    await authPage.loginButton.click();
  });

  // eslint-disable-next-line playwright/expect-expect
  test('Должен сохранить мета-информацию курса', async ({ authPage, gqlHelper }) => {
    await authPage.usernameField.fill(USERS.admin.username);
    await authPage.passwordField.fill(USERS.admin.password);
    await authPage.loginButton.click();

    await authPage.otpField.fill(OtpHelper.generateCode(USERS.admin.otpSecret));
    await authPage.doneButton.click();

    const saveCourseMetaModel = new gqlModels.SaveCourseMetaRequestModel({
      courseMeta: {
        subjectId: '761',
        experience: 1,
      },
    });

    const level = new gqlModels.StudyModuleLevelModel({
      level: 3,
      goalElements: [
        {
          letter: 'А',
          // eslint-disable-next-line id-blacklist
          number: '',
          studentDescription: '3.0',
          studentExample: '3.0',
          order: 1,
        },
      ],
    });

    const module = new gqlModels.StudyModuleMetaModel({
      subjectId: '761',
      stageId: 104,
      duration: 10,
      problem: '1',
      mandatory: true,
      landingTemplateId: '1',
      moduleType: gqlTypes.IModuleType.PmoSimple,
      executionType: gqlTypes.IModuleExecutionType.Individual,
    }).toProjectInput();

    const vars: gqlTypes.IProjectModuleSaveMainInfoMutationVariables = {
      moduleId: null,
      module,
      levels: [level],
    };

    await gqlHelper.useCookiesFromBrowser(authPage.context, {
      'x-edu-org-unit-id': '96098f4b-5708-4c42-a62c-6893419169b3',
      'x-edu-product-id': '96098f4b-5708-4c42-a62c-6893419169b3',
    });

    await gqlHelper.saveCourseMeta(saveCourseMetaModel);
    await gqlHelper.projectModuleSaveMainInfo(vars);
  });
});
