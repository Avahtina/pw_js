import { APIRequestContext, test, expect, BrowserContext, request } from '@playwright/test';
import {
  IProjectModuleSaveMainInfoMutation,
  IProjectModuleSaveMainInfoMutationVariables,
  ISaveCourseMetaMutation,
  ISaveCourseMetaMutationVariables,
  getSdk,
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
    const requester = createGraphQLRequester(this);
    const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = requester;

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
   * Заменяет текущий API-контекст на новый, с куками из BrowserContext
   */
  async useCookiesFromBrowser(browserContext: BrowserContext, extraHeaders: Record<string, string> = {}): Promise<void> {
    const cookies = await browserContext.cookies();
    const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

    // Только базовые HTTP-заголовки, необходимые для корректной работы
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

    const requester = createGraphQLRequester(this);
    const typedRequester: <R, V>(doc: DocumentNode, vars: V, options?: {}) => Promise<R> = requester;

    this.sdk = getSdk(typedRequester);
  }

  /**
   * Универсальный приватный метод для всех мутаций SDK
   */
  private async callMutation<T, V>(mutation: (vars: V) => Promise<T>, vars: V, stepName: string, expectedStatus = 200): Promise<BaseActionsApi<T>> {
    return test.step(`GraphQL: ${stepName}`, async () => {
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
