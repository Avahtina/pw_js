import { ResponseData } from '../api-methods/base-requests';
import { isObject } from 'lodash';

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
