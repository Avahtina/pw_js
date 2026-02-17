import { GraphQLClient } from '../graphql-client';
import { LogoPass } from '../../../utils/graphql/generated/schema.generated';
import { AUTH_DATA } from '../../../utils/data';

export class UserGraphqlApi extends GraphQLClient {
  /**
   * Запрос: GetCurrentUser
   * Описание: Получить данные по текущему пользователю
   */
  async getCurrentUser(): Promise<{
    id: string;
    email: string;
    businessAdminRolesV2: { productId: string; orgUnitId: string; isDefault: boolean }[];
  }> {
    return this.query((query) => {
      const response = query.user!.getCurrentUser;

      return {
        id: response.id!,
        email: response.email!,
        businessAdminRolesV2: response.businessAdminRolesV2!.map((item) => ({
          isDefault: item.isDefault!,
          productId: item.productId!,
          orgUnitId: item.orgUnitId!,
        })),
      };
    });
  }

  /**
   * Запрос: getCurrentUserSchoolRoles
   * Описание: Получить данные по текущему пользователю и его кампусу
   */
  async getCurrentUserSchoolRoles(): Promise<
    {
      userId: string;
      roleCode: string;
      displayableName: string;
      orgUnitId: string;
      orgUnitType?: string;
      orgUnitShortName: string;
      orgUnitFullName: string;
    }[]
  > {
    return this.query((query) => {
      const response = query.user!.getCurrentUserRoles;

      return response.map((item) => ({
        userId: item.userId!,
        roleCode: item.roleCode!,
        displayableName: item.displayableName!,
        orgUnitId: item.orgUnitId!,
        orgUnitType: item.orgUnitType!,
        orgUnitShortName: item.orgUnitShortName!,
        orgUnitFullName: item.orgUnitFullName!,
      }));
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

  /**
   * Запрос: GetAvailableTimeZones
   * Описание: Получить список часовых поясов для пользователя
   */
  async getAvailableTimeZones(): Promise<{ zoneId: string; zoneName: string }[]> {
    return this.query((query) => {
      const response = query.user!.getAvailableTimeZones;

      return response.map((item) => ({
        zoneId: item.zoneId!,
        zoneName: item.zoneName!,
      }));
    });
  }
}
