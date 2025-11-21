import ENV from '../../../utils/ENV';

import { BaseRequests } from '../base-requests';
import { expect, request } from '@playwright/test';
import { BaseActionsApi } from '../base-actions.api';
import { ContextContainer } from '../../../utils/context/default.context';
import { TokenResponse } from '../../model/response/keycloak/token.response';

export class KeycloakApi extends BaseRequests {
  constructor(container: ContextContainer, baseurl: string) {
    super(container, baseurl);
    this.baseURL = `${ENV.AUTH_URL}/auth/realms/EduPowerKeycloak`;
  }

  async login(username: string, password: string): Promise<BaseActionsApi<TokenResponse>> {
    this.container.context = await request.newContext();

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    const data = new URLSearchParams({
      client_id: 'school21',
      grant_type: 'password',
      username: username,
      password: password,
    }).toString();

    const response = await this.post<TokenResponse>('/protocol/openid-connect/token', data, headers);
    expect(response.getStatus, 'Произошла ошибки при авторизации пользователя').toBe(200);

    await this.container.context.dispose();
    this.container.context = await request.newContext({
      storageState: {
        cookies: [
          {
            name: 'tokenId',
            value: response.getBody.access_token,
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'Lax',
            domain: new URL(ENV.PLATFORM_URL).hostname,
            expires: Math.floor(Date.now() / 1000) + 3600,
          },
        ],
        origins: [],
      },
    });

    return response;
  }
}
