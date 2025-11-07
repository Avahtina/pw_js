import * as GraphqlTypes from '../../gql-shemas/generated/graphql-types';

import { BaseActionsApi } from '../base-actions.api';
import { GraphQLApi } from './graphql.api';

export class UserApi extends GraphQLApi {
  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Описание: Устанавливает временные пароли переданным пользователям. Выдает список связок логинов паролей
   */
  async setTemporaryPasswordsAndReturnPairs(
    vars: GraphqlTypes.ISetTemporaryPasswordsAndReturnPairsMutationVariables,
  ): Promise<BaseActionsApi<GraphqlTypes.ISetTemporaryPasswordsAndReturnPairsMutation>> {
    return this.call(this.sdk.setTemporaryPasswordsAndReturnPairs, vars);
  }

  /**
   * Запрос: GetCurrentUser
   * Описание: Получить данные по текущему пользователю
   */
  async getCurrentUser(vars: GraphqlTypes.IGetCurrentUserQueryVariables): Promise<BaseActionsApi<GraphqlTypes.IGetCurrentUserQuery>> {
    return this.call(this.sdk.getCurrentUser, vars);
  }
}
