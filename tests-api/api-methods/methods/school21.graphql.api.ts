import { GraphQLClient } from '../graphql-client';
import { LogoPass, ROLES } from '../../../utils/graphql/generated/schema.generated';
import { AUTH_DATA } from '../../../utils/data';

export class School21GraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetAvailableFroleSetsWithRole
   * Описание: Получить список функциональных ролей по ролям и школам
   */
  async getAvailableFroleSetsWithRole(applicableRole: ROLES): Promise<
    {
      orgUnitId: string;
      functionalRoleSetId: string;
      functionalRoles: { schoolId: string; orgUnitId: string; code: string }[];
    }[]
  > {
    return this.query((query) => {
      const response = query.school21!.getAvailableFroleSetsWithRole({ appicableRole: applicableRole });

      return response.map((item) => ({
        orgUnitId: item.orgUnitId!,
        functionalRoleSetId: item.functionalRoleSetId!,
        functionalRoles: item.functionalRoles?.map((role) => ({
          schoolId: role.schoolId!,
          orgUnitId: role.orgUnitId!,
          code: role.code!,
        })),
      }));
    });
  }

  /**
   * Мутация: SetTemporaryPasswordsAndReturnPairs
   * Описание: Устанавливает временные пароли переданным пользователям. Выдает список связок логинов паролей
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
   * Описание: Метод для изменения пароля пользователя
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
