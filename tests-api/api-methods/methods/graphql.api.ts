import { APIRequestContext, test, expect } from "@playwright/test";
import {
  IProjectModuleSaveMainInfoMutation,
  IProjectModuleSaveMainInfoMutationVariables,
  ISaveCourseMetaMutation,
  ISaveCourseMetaMutationVariables,
  getSdk,
} from "../../gql-shemas/generated/graphql-types";
import { BaseActionsApi } from "../base-actions.api";
import { BaseRequests } from "../base-requests";
import { createGraphQLRequester } from "../graphql-client-adapter";
import { DocumentNode } from "graphql";

/**
 * GraphQL API helper через Playwright APIRequestContext
 * сюда добавляются методы которые будут использоваться берутся они из сгенерированных типов 
 */
export class GraphQLApi extends BaseRequests {
  sdk: ReturnType<typeof getSdk>;

  constructor(baseURL: string, context: APIRequestContext) {
    super(`${baseURL}/services/graphql`, context);
    const requester = createGraphQLRequester(this);
    const typedRequester: <R, V>(
      doc: DocumentNode,
      vars: V,
      options?: {}
    ) => Promise<R> = requester;

    this.sdk = getSdk(typedRequester);
  }

  /**
   * Мутация: ProjectModuleSaveMainInfo
   */
  async projectModuleSaveMainInfo(
    vars: IProjectModuleSaveMainInfoMutationVariables
  ): Promise<BaseActionsApi<IProjectModuleSaveMainInfoMutation>> {
    return this.callMutation<
      IProjectModuleSaveMainInfoMutation,
      IProjectModuleSaveMainInfoMutationVariables
    >(this.sdk.ProjectModuleSaveMainInfo, vars, "ProjectModuleSaveMainInfo", 200);
  }

  /**
   * Мутация: SaveCourseMeta
   */
  async saveCourseMeta(
    vars: ISaveCourseMetaMutationVariables
  ): Promise<BaseActionsApi<ISaveCourseMetaMutation>> {
    return this.callMutation<
      ISaveCourseMetaMutation,
      ISaveCourseMetaMutationVariables
    >(this.sdk.SaveCourseMeta, vars, "SaveCourseMeta", 200);
  }

  /**
   * Универсальный приватный метод для всех мутаций SDK
   */
  private async callMutation<T, V>(
    mutation: (vars: V) => Promise<T>,
    vars: V,
    stepName: string,
    expectedStatus = 200
  ): Promise<BaseActionsApi<T>> {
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
