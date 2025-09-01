import {test, expect} from "../fixtures/auth.fixtures";

const studentData = {

}

test.describe('Авторизация', () => {
    test.beforeEach(async ({ authPage }) => {
        await authPage.openAuth();
        await expect(authPage.usernameField.getLocator).toBeVisible();
    });

    test('проверка отображения', async ({ authPage }) => {
        await expect(authPage.welcomeHeaderBlock.getLocator).toBeVisible();

    });


});