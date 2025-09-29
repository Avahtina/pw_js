import { ICourseType, IAttemptCountingFormulaEnum } from "../../../tests-api/gql-shemas/generated/graphql-types";
import { SaveCourseMetaRequestModel } from "../../../tests-api/gql-shemas/models/project.models";
import {test, expect} from "../fixtures/auth.fixtures";
import {USERS} from "../../../utils/enums/auth-data";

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

    test("Должен сохранить мета-информацию курса", async ({authPage, gqlHelper}) => {
        await authPage.usernameField.fill(USERS.admin.username);
        await authPage.passwordField.fill(USERS.admin.password);
        await authPage.loginButton.click();
        
        await authPage.page.waitForTimeout(10000);

        const saveCourseMetaModel = new SaveCourseMetaRequestModel({
          courseMeta: {
            name: "вотаолтолуфeа",
            description: "олфтыоeлытуао",
            subjectId: "761",
            experience: 1,
            percentageOfCompletion: 100,
            courseType: ICourseType.Intensive,
            tags: [],
            attemptCountingFormula: IAttemptCountingFormulaEnum.Average,
            isUnlimitedAttempts: false,
            attemptsCount: 0,
          },
        });
      
        const result = await gqlHelper.saveCourseMeta(saveCourseMetaModel);

        expect(result.getStatus).toBe(200);
        });
});
