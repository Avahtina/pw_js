import { APIRequestContext, request } from '@playwright/test';

export const createNewAPIContext = async (): Promise<APIRequestContext> => await request.newContext();
