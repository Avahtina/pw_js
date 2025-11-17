import { APIRequestContext } from '@playwright/test';
import * as Methods from '../../tests-api/api-methods/methods';

export class ApiHelper {
  user: Methods.UserGraphqlApi;

  constructor(context: APIRequestContext, baseUrl: string) {
    this.user = new Methods.UserGraphqlApi(context, baseUrl);
  }
}
