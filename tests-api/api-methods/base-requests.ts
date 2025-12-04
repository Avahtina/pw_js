/* eslint-disable @typescript-eslint/no-redundant-type-constituents */
import { APIResponse } from '@playwright/test';
import { BaseActionsApi } from './base-actions.api';
import { ContextContainer } from '../../utils/context/default.context';

const DEFAULT_HEADERS = { 'Content-Type': 'application/json' };

export interface ResponseData<T> {
  status: number;
  body?: T | unknown;
  text?: T | unknown;
  headers: Record<string, string>;
  cookies: { [key: string]: string };
}

export interface GraphQLError {
  message: string;
  locations?: { line: number; column: number }[];
  path?: string[];
  extensions?: {
    code?: string;
    // eslint-disable-next-line @typescript-eslint/member-ordering, @typescript-eslint/no-explicit-any
    [key: string]: any;
  };
}

export interface GraphQLServerResponse<Data> {
  data?: Data;
  errors?: GraphQLError[];
}

export abstract class BaseRequests {
  baseURL: string;
  container: ContextContainer;

  protected constructor(context: ContextContainer, baseURL: string) {
    this.container = context;
    this.baseURL = baseURL;
  }

  protected async post<T>(endpoint: string, data: Object, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.post(`${this.baseURL}${endpoint}`, {
        data: data,
        headers: headers,
      });

      const responseBody: T | undefined = await this.tryParseResponseBody<T>(response);
      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      const responseText: string | undefined = await this.tryParseResponseText(response);

      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
        text: responseText,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      const responseBody = await this.tryParseErrorResponse(error);

      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  protected async get<T>(endpoint: string, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.get(`${this.baseURL}${endpoint}`, {
        headers: headers,
      });

      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      const responseBody: T | undefined = await this.tryParseResponseBody<T>(response);
      const responseText: string | undefined = await this.tryParseResponseText(response);

      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
        text: responseText,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      // Попробуем вернуть тело ответа, даже если оно не соответствует ожидаемому типу
      const responseBody = await this.tryParseErrorResponse(error);
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  protected async put<T>(endpoint: string, data: Object, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.put(`${this.baseURL}${endpoint}`, {
        data: data,
        headers: headers,
      });

      const responseBody: T | undefined = await this.tryParseResponseBody<T>(response);
      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      const responseBody = await this.tryParseErrorResponse(error);
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  protected async delete<T>(endpoint: string, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.delete(`${this.baseURL}${endpoint}`, {
        headers: headers,
      });
      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      return new BaseActionsApi<T>({
        status: response.status(),
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      const responseBody = await this.tryParseErrorResponse(error);
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  protected async patch<T>(endpoint: string, data: Object, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.patch(`${this.baseURL}${endpoint}`, {
        data: data,
        headers: headers,
      });

      const responseBody: T = await response.json();
      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);

      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      const responseBody = await this.tryParseErrorResponse(error);
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  protected async head<T>(endpoint: string, headers: Record<string, string> = DEFAULT_HEADERS): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.container.context.head(`${this.baseURL}${endpoint}`, {
        headers: headers,
      });
      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      const responseBody: T = await response.json();
      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      const responseBody = await this.tryParseErrorResponse(error);
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies: error instanceof Response ? this.parseCookies(error.headers.get('set-cookie')?.split(',') || []) : {},
      });
    }
  }

  private async tryParseErrorResponse(error: unknown): Promise<unknown> {
    if (error instanceof Response) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return
        return await error.json();
      } catch (jsonError) {
        throw new Error(JSON.stringify(error));
      }
    }
    return error;
  }

  private async tryParseResponseBody<T>(response: APIResponse): Promise<T | undefined> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return await response.json();
    } catch (error) {
      return undefined;
    }
  }

  private async tryParseResponseText(response: APIResponse): Promise<string | undefined> {
    try {
      return await response.text();
    } catch (error) {
      return undefined;
    }
  }

  // eslint-disable-next-line
  parseCookies(setCookieHeaders: string | string[]): { [key: string]: string } {
    const cookies: { [key: string]: string } = {};
    const cookieArray = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
    cookieArray.forEach((cookieStr) => {
      const [cookiePair] = cookieStr.split(';');
      const [name, value] = cookiePair.split('=');
      cookies[name.trim()] = value.trim();
    });
    return cookies;
  }
}
