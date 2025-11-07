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
    return this.callMutation<IProjectModuleSaveMainInfoMutation, IProjectModuleSaveMainInfoMutationVariables>(
      this.sdk.projectModuleSaveMainInfo,
      vars,
      'projectModuleSaveMainInfo',
      200,
    );
  }

  /**
   * Мутация: SaveCourseMeta
   */
  async saveCourseMeta(vars: ISaveCourseMetaMutationVariables): Promise<BaseActionsApi<ISaveCourseMetaMutation>> {
    return this.callMutation<ISaveCourseMetaMutation, ISaveCourseMetaMutationVariables>(this.sdk.saveCourseMeta, vars, 'saveCourseMeta request', 200);
  }

  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Устанавливает временные пароли переданным пользователям. Выдает список связок логинов паролей
   */
  async setTemporaryPasswordsAndReturnPairs(
    vars: ISetTemporaryPasswordsAndReturnPairsMutationVariables,
  ): Promise<BaseActionsApi<ISetTemporaryPasswordsAndReturnPairsMutation>> {
    return this.callMutation<ISetTemporaryPasswordsAndReturnPairsMutation, ISetTemporaryPasswordsAndReturnPairsMutationVariables>(
      this.sdk.setTemporaryPasswordsAndReturnPairs,
      vars,
      'setTemporaryPasswordsAndReturnPairs',
    );
  }

  /**
   * Запрос: GetCurrentUser
   * Получить данные по текущему пользователю
   */
  async getCurrentUser(vars: IGetCurrentUserQueryVariables): Promise<BaseActionsApi<IGetCurrentUserQuery>> {
    return this.callMutation<IGetCurrentUserQuery, IGetCurrentUserQueryVariables>(
      this.sdk.getCurrentUser,
      vars,
      'getCurrentUser',
    );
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
  async callMutation<T, V>(mutation: (vars: V) => Promise<T>, vars: V, stepName: string, expectedStatus = 200): Promise<BaseActionsApi<T>> {
    return test.step(`GraphQL: ${stepName}`, async () => {
      const body = await mutation(vars);
      const result = new BaseActionsApi<T>({
        status: expectedStatus,
        body,
        headers: {},
        cookies: {},
      });

      expect(result.getStatus).toBe(expectedStatus);

      console.log(`GraphQL: ${result.getBody}`);
      console.log(`GraphQL: ${result.getStatus}`);
      console.log(`GraphQL: ${result.getGraphQLErrors()}`);
      return result;
    });
  }
}
