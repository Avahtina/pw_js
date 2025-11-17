/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { GraphQLClient } from '../graphql-client';
import { LogoPass } from '../../../utils/graphql/generated/schema.generated';

export class UserGraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetCurrentUser
   * Описание: Получить данные по текущему пользователю
   */
  async getCurrentUser(): Promise<{ id: string; email: string }> {
    return this.graphqlClient.resolve((client) => {
      const response = client.query.user!.getCurrentUser;
      return {
        id: response.id!,
        email: response.email!,
      };
    });
  }

  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Описание: Устанавливает временные пароли переданным пользователям. Выдает список связок логинов паролей
   */
  async setTemporaryPasswordsAndReturnPairs(userIds: string[]): Promise<LogoPass[]> {
    return this.graphqlClient.resolve((client) => {
      const response = client.mutation.user!.setTemporaryPasswordsAndReturnPairs({ userIds });
      return response as LogoPass[];
    });
  }
}
