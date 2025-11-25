import ENV from '../../../utils/ENV';

import { BaseRequests } from '../base-requests';
import { expect, request } from '@playwright/test';
import { ContextContainer } from '../../../utils/context/default.context';
import { BaseActionsApi } from '../base-actions.api';
import { TokenResponse } from '../../model/response/keycloak/token.response';
import { KeycloakActionEnum } from '../../../utils/enums/keycloak.action.enum';

const clientId = 'school21';
const decodeHtmlEntities = (value: string): string => value.replace(/&amp;/g, '&');

// Шаблоны поиска данных из HTML
const REGEX = {
  authCode: /window\.authCode\s*=\s*"([^"]+)"/,
  totpSecret: /window\.totpSecret\s*=\s*"([^"]+)"/,
  loginAction: /window\.loginAction\s*=\s*"([^"]+)"/,
};

/**
 * API-обёртка над Keycloak для выполнения действий:
 * - авторизация по паролю
 * - сброс пароля
 * - настройка TOTP (2FA)
 * - переход по login-actions
 */
export class KeycloakApi extends BaseRequests {
  constructor(container: ContextContainer, baseurl: string) {
    super(container, baseurl);
    this.baseURL = `${ENV.AUTH_URL}/auth/realms/EduPowerKeycloak`;
  }

  /**
   * Выполняет получение access_token через grant_type=password
   * и устанавливает его в cookies текущего контекста.
   */
  async postOpenIdConnectToken(username: string, password: string): Promise<BaseActionsApi<TokenResponse>> {
    const storageState = await this.container.context.storageState();

    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'password',
      username,
      password,
    }).toString();

    const response = await this.post<TokenResponse>('/protocol/openid-connect/token', body, { 'Content-Type': 'application/x-www-form-urlencoded' });
    expect(response.getStatus, 'TokenId успешно получен').toBe(200);

    const accessToken = response.getBody.access_token;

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
            value: accessToken,
            domain: new URL(ENV.PLATFORM_URL).hostname,
            expires: Math.floor(Date.now() / 1000) + 3600,
          },
        ],
        origins: [],
      },
    });

    return response;
  }

  /**
   * Открывает страницу проверки согласованности EDU.
   */
  async getLoginActionsEduConsistencyCheck(tabId: string): Promise<void> {
    const params = new URLSearchParams({
      execution: KeycloakActionEnum.EDU_CONSISTENCY_CHECK,
      client_id: clientId,
      tab_id: tabId,
    });

    const response = await this.get<void>(`/login-actions/required-action?${params}`, { accept: 'text/html' });
    expect(response.getStatus, 'Страница для авторизации успешно получена').toBe(200);
  }

  /**
   * Привязывает TOTP на этапе login-actions.
   */
  async postLoginActionsConfigureTotpEdu(actionUrl: URL, totp: string, totpSecret: string): Promise<void> {
    const body = `totp=${totp}&totpSecret=${totpSecret}`;

    const response = await this.post<void>(`/login-actions/required-action${actionUrl.search}`, body, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(response.getStatus, '2FA успешно привязан').toBe(200);
  }

  /**
   * Сбрасывает пароль на новый и, если требуется, извлекает параметры для настройки OTP.
   *
   * @returns объект с authCode, totpSecret и otpAction либо null
   */
  async postLoginActionsUpdatePassword(
    loginAction: URL,
    username: string,
    password: string,
  ): Promise<{
    authCode: string;
    totpSecret: string;
    otpAction: URL;
  } | null> {
    const body = `password-new=${password}&password-confirm=${password}&username=${username}&password=`;

    const response = await this.post<string>(`/login-actions/required-action${loginAction.search}`, body, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(response.getStatus, 'Пароль успешно сброшен').toBe(200);

    const text = response.getText;

    const authMatch = text.match(REGEX.authCode);
    const secretMatch = text.match(REGEX.totpSecret);
    const actionMatch = text.match(REGEX.loginAction);

    if (!authMatch || !secretMatch || !actionMatch) {
      return null;
    }

    return {
      authCode: authMatch[1].trim(),
      totpSecret: secretMatch[1].trim(),
      otpAction: new URL(decodeHtmlEntities(actionMatch[1])),
    };
  }

  /**
   * Получает URL для шага смены пароля.
   */
  async getLoginActionsUpdatePassword(tabId: string): Promise<URL> {
    const params = new URLSearchParams({
      execution: KeycloakActionEnum.UPDATE_PASSWORD,
      client_id: clientId,
      tab_id: tabId,
    });

    const response = await this.get<string>(`/login-actions/required-action?${params}`, { accept: 'text/html' });
    expect(response.getStatus, 'Страница для сброса пароля успешно получена').toBe(200);

    const match = response.getText.match(REGEX.loginAction);

    if (!match) {
      throw new Error('Не удалось извлечь URL из HTML');
    }

    return new URL(decodeHtmlEntities(match[1]));
  }

  /**
   * Авторизует пользователя по логину и паролю на этапе login-actions.
   */
  async postLoginActionsAuthenticateLogin(actionUrl: URL, username: string, password: string): Promise<URL | null> {
    const body = `username=${username}&password=${password}`;

    const response = await this.post<string>(`/login-actions/authenticate${actionUrl.search}`, body, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    expect(response.getStatus, 'Пользователь успешно авторизован').toBe(200);

    const match = response.getText.match(REGEX.loginAction);
    return match ? new URL(decodeHtmlEntities(match[1])) : null;
  }

  /**
   * Подтверждает OTP-код на этапе login-actions.
   */
  async postLoginActionsAuthenticateOtp(actionUrl: URL, otpCode: string): Promise<string> {
    const body = `otp=${otpCode}`;

    const response = await this.post<string>(`/login-actions/authenticate${actionUrl.search}`, body, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });

    expect(response.getStatus, 'Пользователь успешно авторизован').toBe(200);

    return actionUrl.searchParams.get('tab_id')!;
  }

  /**
   * Инициализирует OpenID Connect login flow
   * и возвращает URL для первого шага login-actions.
   */
  async getOpenIdConnectAuth(): Promise<URL> {
    this.container.context = await request.newContext();

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: ENV.PLATFORM_URL,
      response_mode: 'fragment',
      response_type: 'code',
      scope: 'openid',
      state: crypto.randomUUID(),
      nonce: crypto.randomUUID(),
    }).toString();

    const response = await this.get<string>(`/protocol/openid-connect/auth?${params}`);
    expect(response.getStatus, 'Страница авторизации успешно получена').toBe(200);

    const match = response.getText.match(REGEX.loginAction);

    if (!match) {
      throw new Error('Не удалось извлечь URL из HTML');
    }

    return new URL(decodeHtmlEntities(match[1]));
  }
}
