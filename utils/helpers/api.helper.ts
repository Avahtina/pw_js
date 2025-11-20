import * as Methods from '../../tests-api/api-methods/methods';
import { ContextContainer } from '../context/default.context';

export class ApiHelper {
  user: Methods.UserGraphqlApi;
  keycloak: Methods.KeycloakApi;
  systemAdmin: Methods.SystemAdminGraphqlApi;

  constructor(context: ContextContainer, baseUrl: string) {
    this.user = new Methods.UserGraphqlApi(context, baseUrl);
    this.keycloak = new Methods.KeycloakApi(context, baseUrl);
    this.systemAdmin = new Methods.SystemAdminGraphqlApi(context, baseUrl);
  }
}
