import { APIRequestContext } from '@playwright/test';
import { test as base, expect } from '../../../tests-ui/base/fixtures/base.fixtures';
import ENV from '../../../utils/ENV';
import { ApiInit } from '../../contexts/apiInit';


export interface AllApiHelpers {
  bffInit: APIRequestContext;
}

export const test = base.extend<AllApiHelpers>({
  bffInit: [
    async ({}, use): Promise<void> => {
      const bffInit = await ApiInit.create();
      await use(bffInit.currentContext);
      await bffInit.requestContext.dispose();
    },
    { auto: true },
  ],
});

export { expect };
