import { GraphQLClient } from '../graphql-client';
import { ROLES } from '../../../utils/graphql/generated/schema.generated';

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
}
