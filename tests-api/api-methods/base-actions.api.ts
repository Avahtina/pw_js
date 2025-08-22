import { ResponseData } from './base-requests';
import { GraphQLError, GraphQLServerResponse } from './graphQl-request';

export class BaseActionsApi<T> {
  response: ResponseData<T>;

  constructor(response: ResponseData<T>) {
    this.response = response;
  }

  get getBody(): T {
    return this.response.body as T;
  }

  get getStatus(): number {
    return this.response.status;
  }

  getGraphQLErrors(): GraphQLError[] | undefined {
    const raw = this.response.body as unknown as GraphQLServerResponse<unknown>;
    return raw?.errors;
  }

  getGraphQLErrorCode(): string | undefined {
    return this.getGraphQLErrors()?.[0]?.extensions?.code;
  }

  getGraphQLErrorMessage(): string | undefined {
    return this.getGraphQLErrors()?.[0]?.message;
  }

  get getHeaders(): Record<string, string> {
    return this.response.headers;
  }

  get getCookies(): { [p: string]: string } {
    return this.response.cookies;
  }

  getCookieValue(name: string): string | undefined {
    return this.response.cookies[name];
  }
}
