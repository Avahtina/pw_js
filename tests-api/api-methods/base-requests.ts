import { APIRequestContext, APIResponse } from '@playwright/test';
import { BaseActionsApi } from './base-actions.api';

export interface ResponseData<T> {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
  body?: T | unknown;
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

export interface GraphQLServerResponse<Data>  {
  data?: Data;
  errors?: GraphQLError[];
}

export abstract class BaseRequests {
  baseURL: string;
  context: APIRequestContext;

  protected constructor(baseURL: string, context: APIRequestContext) {
    this.baseURL = baseURL;
    this.context = context;
  }

  
  async post<T>(
    endpoint: string,
    data: Object,
    headers: Record<string, string> = {
      Accept: '*/*',
      'Content-Type': 'application/json',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.post(`${this.baseURL}${endpoint}`, {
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

  async get<T>(
    endpoint: string,
    headers: Record<string, string> = {
      Accept: '*/*',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.get(`${this.baseURL}${endpoint}`, {
        headers: headers,
      });

      const responseCookies = this.parseCookies(response.headers()['set-cookie'] || []);
      const responseBody: T | undefined = await this.tryParseResponseBody<T>(response);
      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody,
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

  async put<T>(
    endpoint: string,
    data: Object,
    headers: Record<string, string> = {
      Accept: '*/*',
      'Content-Type': 'application/json',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.put(`${this.baseURL}${endpoint}`, {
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


  async delete<T>(
    endpoint: string,
    headers: Record<string, string> = {
      Accept: '*/*',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.delete(`${this.baseURL}${endpoint}`, {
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

  async patch<T>(
    endpoint: string,
    data: Object,
    headers: Record<string, string> = {
      Accept: '*/*',
      'Content-Type': 'application/json',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.patch(`${this.baseURL}${endpoint}`, {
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
  async graphql<T>(
    query: string,
    variables?: Record<string, unknown>,
    headers: Record<string, string> = {
      Accept: "*/*",
      "Content-Type": "application/json",
    },
    operationName?: string
  ): Promise<BaseActionsApi<T>> {
    const payload: Record<string, unknown> = { query, variables };
    if (operationName) {
      payload.operationName = operationName;
    }
  
    console.log("GraphQL Request:", JSON.stringify(payload, null, 2));
    console.log("Headers:", headers);
  
    try {
      // Playwright / axios-like API использует data, а не body
      const response = await this.context.post(this.baseURL, {
        headers,
        data: payload, // <-- заменили body на data
      });
  
      const responseBody = await this.tryParseResponseBody<{ data: T }>(response);
      const responseCookies = this.parseCookies(
        response.headers()["set-cookie"] || []
      );
  
      console.log("GraphQL Response:", responseBody);
  
      return new BaseActionsApi<T>({
        status: response.status(),
        body: responseBody?.data as T,
        headers: response.headers(),
        cookies: responseCookies,
      });
    } catch (error) {
      console.error("GraphQL request failed:", {
        error,
        query,
        variables,
        headers,
        operationName,
      });
  
      const responseBody = await this.tryParseErrorResponse(error);
  
      return new BaseActionsApi<T>({
        status: error instanceof Response ? error.status : 0,
        body: responseBody as T,
        headers: {},
        cookies:
          error instanceof Response
            ? this.parseCookies(
                error.headers.get("set-cookie")?.split(",") || []
              )
            : {},
      });
    }
  }  

  async head<T>(
    endpoint: string,
    headers: Record<string, string> = {
      Accept: '*/*',
    },
  ): Promise<BaseActionsApi<T>> {
    try {
      const response = await this.context.head(`${this.baseURL}${endpoint}`, {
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

  // eslint-disable-next-line
  parseCookies(setCookieHeaders: string | string[]): { [key: string]: string } {
    const cookies: { [key: string]: string } = {};
    const cookieArray = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
    cookieArray.forEach(cookieStr => {
      const [cookiePair] = cookieStr.split(';');
      const [name, value] = cookiePair.split('=');
      cookies[name.trim()] = value.trim();
    });
    return cookies;
  }
}
