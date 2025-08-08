import { APIRequestContext } from '@playwright/test';
import { createNewAPIContext } from '../../utils/context/default.context';

export class ApiInit {
  requestContext: APIRequestContext;

  constructor(requestContext: APIRequestContext) {
    this.requestContext = requestContext;
  }

  get currentContext(): APIRequestContext {
    return this.requestContext;
  }

  static async create(): Promise<ApiInit> {
    const requestContext = await createNewAPIContext();
    return new ApiInit(requestContext);
  }
}
