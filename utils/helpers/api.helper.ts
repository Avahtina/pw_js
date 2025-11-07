import { APIRequestContext } from '@playwright/test';
import * as Methods from '../../tests-api/api-methods/methods';

export class ApiHelper {
  user: Methods.UserApi;
  systemAdminApi: Methods.SystemAdminApi;

  constructor(baseUrl: string, context: APIRequestContext) {
    this.user = new Methods.UserApi(baseUrl, context);
    this.systemAdminApi = new Methods.SystemAdminApi(baseUrl, context);
  }
}
