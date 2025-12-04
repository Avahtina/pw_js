import ENV from '../../../utils/ENV';
import { expect, test as base } from '../../base/fixtures/base.fixtures';

import { AuthPage } from '../elements/page-objects/auth/auth.page';
import { AuthInit } from '../elements/page-objects/auth.init';
import { ApiHelper } from '../../../utils/helpers';

interface AuthFixtures {
  authAppInit: AuthInit;
  authPage: AuthPage;
  apiHelper: ApiHelper;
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
    await use(new AuthPage(authAppInit.page, authAppInit.browserContext, ENV.PLATFORM_URL));
  },

  apiHelper: async ({ authAppInit }, use) => {
    await use(new ApiHelper(authAppInit.apiContextContainer, ENV.PLATFORM_URL));
  },
});

export { expect };
