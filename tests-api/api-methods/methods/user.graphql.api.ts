import { GraphQLClient } from '../graphql-client';
import { LogoPass } from '../../../utils/graphql/generated/schema.generated';
import { AUTH_DATA } from '../../../utils/data';

export class UserGraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetCurrentUser
   * Описание: Получить данные по текущему пользователю
   */
  async getCurrentUser(): Promise<{ id: string; email: string }> {
    return this.query((query) => {
      const response = query.user!.getCurrentUser;
      return {
        id: response.id!,
        email: response.email!,
      };
    });
  }

  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Описание: Установить временные пароли переданным пользователям. Выдает список связок логинов паролей
   */
  async setTemporaryPasswordsAndReturnPairs(userIds: string[]): Promise<LogoPass[]> {
    return this.mutation((mutation) => {
      const response = mutation.user!.setTemporaryPasswordsAndReturnPairs({ userIds });
      return response.map((item) => ({
        login: item!.login!,
        password: item!.password!,
      }));
    });
  }

  /**
   * Мутация: SetPassword
   * Описание: Изменить пароль авторизованному пользователя
   */
  async setPassword(oldPassword: string, newPassword = AUTH_DATA.DEFAULT_PASSWORD): Promise<{ id: string }> {
    return this.mutation((mutation) => {
      const response = mutation.user!.setPassword({ oldPassword, newPassword });
      return {
        id: response!.id!,
      };
    });
  }
}
