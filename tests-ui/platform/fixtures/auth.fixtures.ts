import { expect, test as base } from '../../base/fixtures/base.fixtures';
import { AuthPage } from '../elements/page-objects/auth/auth/auth.page';
import { AuthInit } from '../elements/page-objects/auth/auth.init';
import { GraphQLApi } from '../../../tests-api/api-methods/methods/graphql.api';
import ENV from '../../../utils/ENV';

interface AuthFixtures {
  authPage: AuthPage;
  authAppInit: AuthInit;
  gqlHelper: GraphQLApi;
}

export const test = base.extend<AuthFixtures>({
  authAppInit: [
    async ({ browser }, use): Promise<void> => {
      const authInit = await AuthInit.create(browser);
      await use(authInit);
      await authInit.currentContext.close();
    },
    { auto: true },
  ],

  authPage: async ({ authAppInit }, use) => {
    await use(new AuthPage(authAppInit.page, authAppInit.currentContext, ENV.PLATFORM_URL));
  },

  gqlHelper: async ({ authAppInit }, use) => {
    await use(new GraphQLApi(ENV.PLATFORM_URL, authAppInit.requestContext));
  },
});

export { expect };
