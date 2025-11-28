import { GraphQLError, GraphQLServerResponse, ResponseData } from './base-requests';

export class BaseActionsApi<T> {
  response: ResponseData<T>;

  constructor(response: ResponseData<T>) {
    this.response = response;
  }

  get getBody(): T {
    return this.response.body as T;
  }

  get getText(): T {
    return this.response.text as T;
  }

  get getStatus(): number {
    return this.response.status;
  }

  get getHeaders(): Record<string, string> {
    return this.response.headers;
  }

  get getCookies(): { [p: string]: string } {
    return this.response.cookies;
  }

  getGraphQLErrors(): GraphQLError[] | undefined {
    const raw = this.response.body as GraphQLServerResponse<unknown>;
    return raw?.errors;
  }

  getGraphQLErrorCode(): string | undefined {
    return this.getGraphQLErrors()?.[0]?.extensions?.code;
  }

  getGraphQLErrorMessage(): string | undefined {
    return this.getGraphQLErrors()?.[0]?.message;
  }

  getCookieValue(name: string): string | undefined {
    return this.response.cookies[name];
  }
}
