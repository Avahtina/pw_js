import { AUTH_DATA } from '../data';
import { APIRequestContext } from '@playwright/test';
import { ContextContainer } from '../context/default.context';

import * as Methods from '../../tests-api/api-methods/methods';
import { UserModel } from '../../tests-api/model/request/system-admin/user.request';

export class ApiHelper {
  user: Methods.UserGraphqlApi;
  keycloak: Methods.KeycloakApi;
  school21: Methods.School21GraphqlApi;
  systemAdmin: Methods.SystemAdminGraphqlApi;

  constructor(context: ContextContainer, baseUrl: string) {
    this.user = new Methods.UserGraphqlApi(context, baseUrl);
    this.keycloak = new Methods.KeycloakApi(context, baseUrl);
    this.school21 = new Methods.School21GraphqlApi(context, baseUrl);
    this.systemAdmin = new Methods.SystemAdminGraphqlApi(context, baseUrl);
  }

  async login(username: string, password: string): Promise<APIRequestContext> {
    const authUrl = await this.keycloak.getOpenIdConnectAuth();
    const tabId = await this.keycloak.postLoginActionsAuthenticate(authUrl, username, password);

    await this.keycloak.getLoginActionsEduConsistencyCheck(tabId);
    await this.keycloak.postOpenIdConnectToken(username, password);

    return this.keycloak.container.context;
  }

  async registerEmployee(model: UserModel, isResetTempPassword = true): Promise<{ login: string; password: string }> {
    const userData = await this.systemAdmin.saveUser(model);
    const tempPasswords = await this.user.setTemporaryPasswordsAndReturnPairs([userData.id]);
    let creeds = { login: tempPasswords[0].login!, password: tempPasswords[0].password! };

    if (isResetTempPassword) {
      const authUrl = await this.keycloak.getOpenIdConnectAuth();
      const tabId = await this.keycloak.postLoginActionsAuthenticate(authUrl, creeds.login, creeds.password);

      const updatePasswordUrl = await this.keycloak.getLoginActionsUpdatePassword(tabId);
      await this.keycloak.postLoginActionsUpdatePassword(updatePasswordUrl, creeds.login, AUTH_DATA.DEFAULT_PASSWORD);
      creeds = { login: creeds.login, password: AUTH_DATA.DEFAULT_PASSWORD };
    }

    return creeds;
  }
}
