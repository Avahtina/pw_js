/* eslint-disable */
import { BaseActionsApi } from './base-actions.api';
import { APIResponse } from '@playwright/test';
import { BaseRequests } from './base-requests';

interface GraphQLRequest<Output> {
  operation: 'query' | 'mutation';
  operationName: string;
  input?: any;
  fields: readonly (keyof Output)[];
}

export interface GraphQLError {
  message: string;
  path?: string[];
  extensions?: {
    code?: string;
    [key: string]: any;
  };
}

export interface GraphQLServerResponse<Data> {
  data?: Record<string, Data>;
  errors?: GraphQLError[];
}

// === Основной класс ===
export class TypedGraphQLApi extends BaseRequests {
  async graphql<Output>(request: GraphQLRequest<Output>): Promise<BaseActionsApi<Output>> {
    const { operation, operationName, input, fields } = request;

    // Формируем GraphQL-запрос как строку
    const query = `
      ${operation} ${operationName}($input: any) {
        ${operationName}(input: $input) {
          ${fields.join(' ')}
        }
      }
    `
      .replace(/\s+/g, ' ')
      .trim();

    const requestBody = {
      query,
      variables: input ? { input } : undefined,
    };

    try {
      const response = await this.post<GraphQLServerResponse<Output>>('/graphql', requestBody, {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      });

      const rawData = response.getBody; // → { data?, errors? }
      const resultBody = rawData?.data?.[operationName];

      (response as any).response.body = resultBody;

      return response as BaseActionsApi<Output>;
    } catch (error) {
      // 500, 400, network, timeout
      if (error instanceof Error && 'response' in error) {
        const apiResponse = (error as any).response as APIResponse;
        const status = apiResponse.status();
        const headers = apiResponse.headers();
        const cookies = this.parseCookies(headers['set-cookie'] || []);

        let body: any;
        try {
          const json = await apiResponse.json();
          body = (json as GraphQLServerResponse<Output>)?.data?.[operationName];
        } catch (e) {
          // Не JSON
        }

        return new BaseActionsApi<Output>({
          status,
          body,
          headers,
          cookies,
        });
      }

      // Fallback
      return new BaseActionsApi<Output>({
        status: 0,
        body: undefined,
        headers: {},
        cookies: {},
      });
    }
  }
}
