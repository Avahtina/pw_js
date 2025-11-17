import ENV from '../../utils/ENV';

import { APIRequestContext } from '@playwright/test';
import { expect, test as base } from '../../tests-ui/base/fixtures/base.fixtures';
import { ApiInit } from '../contexts/api.init';
import { ApiHelper } from '../../utils/helpers';

export interface ApiFixtures {
  apiInit: APIRequestContext;
  apiHelper: ApiHelper;
}

export const test = base.extend<ApiFixtures>({
  apiInit: [
    async ({}, use): Promise<void> => {
      const context = await ApiInit.create();
      await use(context.currentContext);
      await context.requestContext.dispose();
    },
    { auto: true },
  ],

  apiHelper: async ({ apiInit }, use): Promise<void> => {
    await use(new ApiHelper(apiInit, ENV.PLATFORM_URL));
  },
});

export { expect };
