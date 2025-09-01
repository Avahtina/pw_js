import { test as base, expect } from '../../base/fixtures/base.fixtures';
import {AuthPage} from "../elements/page-objects/auth/auth.page";
import {AuthAppInit} from "../elements/page-objects/auth/auth-app.init";
import ENV from "../../../ENV";

interface AuthAppFixtures {
    authPage: AuthPage;
    authAppInit: AuthAppInit;
}

export const test = base.extend<AuthAppFixtures>({
    authAppInit: [
        async ({ browser }, use): Promise<void> => {
            const studentInit = await AuthAppInit.create(browser);
            await use(studentInit);
            await studentInit.currentContext.close();
        },
        { auto: true },
    ],

    authPage: async ({ authAppInit }, use) => {
        await use(new AuthPage(authAppInit.page, authAppInit.currentContext, ENV.DOMAIN));
    }
});

export { expect };