import ENV from '../../utils/ENV';

import { expect, test as base } from '../../tests-ui/base/fixtures/base.fixtures';
import { ApiInit } from '../contexts/api.init';
import { ApiHelper } from '../../utils/helpers';

export interface ApiFixtures {
  apiInit: ApiInit;
  apiHelper: ApiHelper;
}

export const test = base.extend<ApiFixtures>({
  apiInit: [
    async ({}, use): Promise<void> => {
      const apiInit = await ApiInit.create();
      await use(apiInit);
      await apiInit.contextContainer.context.dispose();
    },
    { auto: true },
  ],

  apiHelper: async ({ apiInit }, use): Promise<void> => {
    await use(new ApiHelper(apiInit.contextContainer, ENV.PLATFORM_URL));
  },
});

export { expect };
