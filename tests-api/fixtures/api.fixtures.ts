import { APIRequestContext } from '@playwright/test';
import { expect, test as base } from '../../tests-ui/base/fixtures/base.fixtures';
import { ApiInit } from '../contexts/api.init';
import { GraphQLApi } from '../api-methods/methods/graphql.api';
import ENV from '../../utils/ENV';

export interface ApiFixtures {
  apiInit: APIRequestContext;
  gqlMethods: GraphQLApi;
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

  gqlMethods: async ({ apiInit }, use): Promise<void> => {
    await use(new GraphQLApi(ENV.PLATFORM_URL, apiInit));
  },
});

export { expect };
