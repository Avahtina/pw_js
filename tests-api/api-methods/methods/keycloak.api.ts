import ENV from '../../../utils/ENV';

import { BaseRequests } from '../base-requests';
import { expect, request } from '@playwright/test';
import { ContextContainer } from '../../../utils/context/default.context';
import { BaseActionsApi } from '../base-actions.api';
import { TokenResponse } from '../../model/response/keycloak/token.response';
import { KeycloakActionEnum } from '../../../utils/enums/keycloak.action.enum';

const clientId = 'school21';

export class KeycloakApi extends BaseRequests {
  constructor(container: ContextContainer, baseurl: string) {
    super(container, baseurl);
    this.baseURL = `${ENV.AUTH_URL}/auth/realms/EduPowerKeycloak`;
  }

  async postOpenIdConnectToken(username: string, password: string): Promise<BaseActionsApi<TokenResponse>> {
    const storageState = await this.container.context.storageState();

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    const data = new URLSearchParams({
      client_id: clientId,
      grant_type: 'password',
      username: username,
      password: password,
    }).toString();

    const response = await this.post<TokenResponse>('/protocol/openid-connect/token', data, headers);
    expect(response.getStatus, 'TokenId успешно получен').toBe(200);

    this.container.context = await request.newContext({
      storageState: {
        cookies: [
          ...storageState.cookies,
          {
            name: 'tokenId',
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'Lax',
            value: response.getBody.access_token,
            domain: new URL(ENV.PLATFORM_URL).hostname,
            expires: Math.floor(Date.now() / 1000) + 3600,
          },
        ],
        origins: [],
      },
    });

    return response;
  }

  async getLoginActionsEduConsistencyCheck(tabId: string): Promise<void> {
    const params = new URLSearchParams({
      execution: KeycloakActionEnum.EDU_CONSISTENCY_CHECK,
      client_id: clientId,
      tab_id: tabId,
    }).toString();

    const response = await this.get<string>(`/login-actions/required-action?${params}`, {
      accept: 'text/html',
    });
    expect(response.getStatus, 'Страница для авторизации успешно получена').toBe(200);
  }

  async postLoginActionsUpdatePassword(loginAction: URL, username: string, password: string): Promise<string> {
    const data = `password-new=${password}&password-confirm=${password}&username=${username}&password=`;
    const response = await this.post<void>(`/login-actions/required-action${loginAction.search}`, data, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(response.getStatus, 'Пароль успешно сброшен').toBe(200);

    return loginAction.searchParams.get('tab_id')!;
  }

  async getLoginActionsUpdatePassword(tabId: string): Promise<URL> {
    const params = new URLSearchParams({
      execution: KeycloakActionEnum.UPDATE_PASSWORD,
      client_id: clientId,
      tab_id: tabId,
    }).toString();

    const response = await this.get<string>(`/login-actions/required-action?${params}`, {
      accept: 'text/html',
    });
    expect(response.getStatus, 'Страница для сброса пароля успешно получена').toBe(200);

    const loginActionMatch = response.getText.match(/window\.loginAction\s*=\s*"([^"]+)"/);

    if (!loginActionMatch) {
      throw new Error('Не удалось извлечь URL из HTML');
    }

    const decodeHtmlEntities = (url: string): string => url.replace(/&amp;/g, '&');
    const decodeLoginAction = decodeHtmlEntities(loginActionMatch[1]);

    return new URL(decodeLoginAction);
  }

  async postLoginActionsAuthenticate(loginAction: URL, username: string, password: string): Promise<string> {
    const data = `username=${username}&password=${password}`;
    const response = await this.post<void>(`/login-actions/authenticate${loginAction.search}`, data, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(response.getStatus, 'Пользователь успешно авторизован').toBe(200);

    return loginAction.searchParams.get('tab_id')!;
  }

  async getOpenIdConnectAuth(): Promise<URL> {
    this.container.context = await request.newContext();

    const data = new URLSearchParams({
      client_id: clientId,
      redirect_uri: ENV.PLATFORM_URL,
      response_mode: 'fragment',
      response_type: 'code',
      scope: 'openid',
    }).toString();

    const response = await this.get<string>(`/protocol/openid-connect/auth?${data}`, { accept: 'text/html' });
    expect(response.getStatus, 'Страница авторизации успешно получена').toBe(200);

    const loginActionMatch = response.getText.match(/window\.loginAction\s*=\s*"([^"]+)"/);

    if (!loginActionMatch) {
      throw new Error('Не удалось извлечь URL из HTML');
    }

    const decodeHtmlEntities = (url: string): string => url.replace(/&amp;/g, '&');
    const decodeLoginAction = decodeHtmlEntities(loginActionMatch[1]);

    return new URL(decodeLoginAction);
  }
}
