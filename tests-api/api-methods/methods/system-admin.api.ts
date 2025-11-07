import * as GraphqlTypes from '../../gql-shemas/generated/graphql-types';

import { BaseActionsApi } from '../base-actions.api';
import { GraphQLApi } from './graphql.api';

export class SystemAdminApi extends GraphQLApi {
  /**
   * Мутация: ProjectModuleSaveMainInfo
   * Описание:
   */
  async projectModuleSaveMainInfo(
    vars: GraphqlTypes.IProjectModuleSaveMainInfoMutationVariables,
  ): Promise<BaseActionsApi<GraphqlTypes.IProjectModuleSaveMainInfoMutation>> {
    return this.call(this.sdk.projectModuleSaveMainInfo, vars, 200);
  }

  /**
   * Мутация: SaveCourseMeta
   * Описание: Сохранение мета-информации по группе проектов (курсу)
   */
  async saveCourseMeta(vars: GraphqlTypes.ISaveCourseMetaMutationVariables): Promise<BaseActionsApi<GraphqlTypes.ISaveCourseMetaMutation>> {
    return this.call(this.sdk.saveCourseMeta, vars, 200);
  }
}
