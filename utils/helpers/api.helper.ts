import { APIRequestContext } from '@playwright/test';
import * as Methods from '../../tests-api/api-methods/methods';

export class ApiHelper {
  user: Methods.UserApi;
  systemAdmin: Methods.SystemAdminApi;

  constructor(baseUrl: string, context: APIRequestContext) {
    this.user = new Methods.UserApi(baseUrl, context);
    this.systemAdmin = new Methods.SystemAdminApi(baseUrl, context);
  }
}
