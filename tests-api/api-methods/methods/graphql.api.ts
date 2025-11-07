import { APIRequestContext, BrowserContext, expect, request, test } from '@playwright/test';
import {
  getSdk,
  IGetCurrentUserQuery,
  IGetCurrentUserQueryVariables,
  IProjectModuleSaveMainInfoMutation,
  IProjectModuleSaveMainInfoMutationVariables,
  ISaveCourseMetaMutation,
  ISaveCourseMetaMutationVariables,
  ISetTemporaryPasswordsAndReturnPairsMutation,
  ISetTemporaryPasswordsAndReturnPairsMutationVariables,
} from '../../gql-shemas/generated/graphql-types';
import { BaseActionsApi } from '../base-actions.api';
import { BaseRequests } from '../base-requests';
import { createGraphQLRequester } from '../graphql-client-adapter';
import { DocumentNode } from 'graphql';

/**
 * GraphQL API helper через Playwright APIRequestContext
 * сюда добавляются методы которые будут использоваться берутся они из сгенерированных типов
 */
export class GraphQLApi extends BaseRequests {
  sdk: ReturnType<typeof getSdk>;

  constructor(baseURL: string, context: APIRequestContext) {
    super(`${baseURL}/services/graphql`, context);
    const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = createGraphQLRequester(this);

    this.sdk = getSdk(typedRequester);
  }

  /**
   * Мутация: ProjectModuleSaveMainInfo
   */
  async projectModuleSaveMainInfo(vars: IProjectModuleSaveMainInfoMutationVariables): Promise<BaseActionsApi<IProjectModuleSaveMainInfoMutation>> {
    return this.callMutation(this.sdk.projectModuleSaveMainInfo, vars, 200);
  }

  /**
   * Мутация: SaveCourseMeta
   */
  async saveCourseMeta(vars: ISaveCourseMetaMutationVariables): Promise<BaseActionsApi<ISaveCourseMetaMutation>> {
    return this.callMutation(this.sdk.saveCourseMeta, vars, 200);
  }

  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Устанавливает временные пароли переданным пользователям. Выдает список связок логинов паролей
   */
  async setTemporaryPasswordsAndReturnPairs(
    vars: ISetTemporaryPasswordsAndReturnPairsMutationVariables,
  ): Promise<BaseActionsApi<ISetTemporaryPasswordsAndReturnPairsMutation>> {
    return this.callMutation(this.sdk.setTemporaryPasswordsAndReturnPairs, vars);
  }

  /**
   * Запрос: GetCurrentUser
   * Получить данные по текущему пользователю
   */
  async getCurrentUser(vars: IGetCurrentUserQueryVariables): Promise<BaseActionsApi<IGetCurrentUserQuery>> {
    return this.callMutation(this.sdk.getCurrentUser, vars);
  }

  /**
   * Заменяет текущий API-контекст на новый, с куками из BrowserContext
   */
  async useCookiesFromBrowser(browserContext: BrowserContext, extraHeaders: Record<string, string> = {}): Promise<void> {
    const cookies = await browserContext.cookies();
    const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

    const baseHeaders = {
      Cookie: cookieHeader,
      'Content-Type': 'application/json',
      Accept: '*/*',
    };

    const mergedHeaders = { ...baseHeaders, ...extraHeaders };
    const newApiContext = await request.newContext({
      baseURL: this.baseURL,
      extraHTTPHeaders: mergedHeaders,
    });

    if (this.context) {
      await this.context.dispose();
    }
    this.context = newApiContext;

    const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = createGraphQLRequester(this);

    this.sdk = getSdk(typedRequester);
  }

  /**
   * Универсальный метод для всех мутаций SDK
   */
  async callMutation<T, V>(mutation: (vars: V) => Promise<T>, vars: V, expectedStatus = 200): Promise<BaseActionsApi<T>> {
    const operationName = mutation.name || 'Unknown GraphQL Operation';

    return test.step(`GraphQL: ${operationName}`, async () => {
      const body = await mutation(vars);
      const result = new BaseActionsApi<T>({
        status: expectedStatus,
        body,
        headers: {},
        cookies: {},
      });

      expect(result.getStatus).toBe(expectedStatus);
      return result;
    });
  }
}
