import { test as base, expect } from '../../base/fixtures/base.fixtures';
import {AuthPage} from "../elements/page-objects/auth/auth.page";
import {AuthAppInit} from "../elements/page-objects/auth/auth-app.init";
import ENV from "../../../ENV";
import { GraphQLApi } from '../../../tests-api/api-methods/methods/graphql.api';

interface AuthAppFixtures {
    authPage: AuthPage;
    authAppInit: AuthAppInit;
    gqlHelper: GraphQLApi;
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
    },

    gqlHelper: async ({ authAppInit }, use) => {
        await use(new GraphQLApi(ENV.DOMAIN, authAppInit.requestContext));
      }

      
});

export { expect };
