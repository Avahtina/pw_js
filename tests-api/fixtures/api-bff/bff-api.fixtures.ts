import { APIRequestContext } from '@playwright/test';
import { test as base, expect } from '../../../tests-ui/base/fixtures/base.fixtures';
import { ApiInit } from '../../contexts/apiInit';
import { GraphQLApi } from '../../api-methods/methods/graphql.api';
import ENV from '../../../ENV';

export interface AllApiHelpers {
  bffInit: APIRequestContext;
  gqlMethods: GraphQLApi;
}

export const test = base.extend<AllApiHelpers>({
  bffInit: [
    async ({}, use): Promise<void> => {
      const context = await ApiInit.create();
      await use(context.currentContext);
      await context.requestContext.dispose();
    },
    { auto: true },
  ],

  gqlMethods: async ({ bffInit }, use): Promise<void> => {
    await use(new GraphQLApi(ENV.DOMAIN, bffInit));
  },
});

export { expect };
