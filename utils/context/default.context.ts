import { APIRequestContext, request } from '@playwright/test';

export interface ContextContainer {
  context: APIRequestContext;
}

export const createNewAPIContext = async (): Promise<ContextContainer> => ({
  context: await request.newContext(),
});
