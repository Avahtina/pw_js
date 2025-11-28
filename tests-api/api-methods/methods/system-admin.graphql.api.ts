/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { GraphQLClient } from '../graphql-client';
import { UserInput } from '../../../utils/graphql/generated/schema.generated';

export class SystemAdminGraphqlApi extends GraphQLClient {
  /**
   * Мутация: SaveUser
   * Описание: Создание пользователя
   */
  async saveUser(user: UserInput): Promise<{ id: string; email: string; login: string }> {
    return this.mutation((mutation) => {
      const response = mutation.systemAdmin!.saveUser({ user });
      return {
        id: response.id!,
        email: response.email!,
        login: response.login!,
      };
    });
  }
}
