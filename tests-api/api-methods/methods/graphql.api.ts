// import { DocumentNode } from 'graphql';
// import { APIRequestContext, BrowserContext, request, test } from '@playwright/test';
//
// import { BaseRequests } from '../base-requests';
// import { BaseActionsApi } from '../base-actions.api';
// import { expect } from '../../../utils/extensions/expect';
// import { getSdk } from '../../gql-shemas/generated/graphql-types';
// import { createGraphQLRequester } from '../adapter/graphql.adapter';
//
// /**
//  * GraphQL API helper через Playwright APIRequestContext
//  * сюда добавляются методы, которые будут использоваться берутся они из сгенерированных типов
//  */
// export class GraphQLApi extends BaseRequests {
//   sdk: ReturnType<typeof getSdk>;
//
//   constructor(baseURL: string, context: APIRequestContext) {
//     super(`${baseURL}/services/graphql`, context);
//     const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = createGraphQLRequester(this);
//
//     this.sdk = getSdk(typedRequester);
//   }
//
//   /**
//    * Заменяет текущий API-контекст на новый, с куками из BrowserContext
//    */
//   async useCookiesFromBrowser(browserContext: BrowserContext, extraHeaders: Record<string, string> = {}): Promise<void> {
//     const cookies = await browserContext.cookies();
//     const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
//
//     const baseHeaders = {
//       Cookie: cookieHeader,
//       'Content-Type': 'application/json',
//       Accept: '*/*',
//     };
//
//     const mergedHeaders = { ...baseHeaders, ...extraHeaders };
//     const newApiContext = await request.newContext({
//       baseURL: this.baseURL,
//       extraHTTPHeaders: mergedHeaders,
//     });
//
//     if (this.context) {
//       await this.context.dispose();
//     }
//     this.context = newApiContext;
//
//     const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = createGraphQLRequester(this);
//
//     this.sdk = getSdk(typedRequester);
//   }
//
//   /**
//    * Универсальный метод для всех мутаций и запросов SDK
//    */
//   async call<T, V>(mutation: (vars: V) => Promise<T>, vars: V, expectedStatus = 200): Promise<BaseActionsApi<T>> {
//     const operationName = mutation.name || 'Неизвестная graphQL операция';
//
//     return test.step(`Вызов graphQL операции: ${operationName}`, async () => {
//       const response = (await mutation(vars)) as BaseActionsApi<T>;
//
//       expect(response).toBeApiStatus(expectedStatus);
//       return response;
//     });
//   }
// }
