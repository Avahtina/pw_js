import { GraphQLClient } from '../graphql-client';
import { ROLES } from '../../../utils/graphql/generated/schema.generated';
import { SchoolRequest } from '../../model/request';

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
   * Мутация: SaveSchool
   * Описание: Добавить кампус
   */
  async saveSchool(school: SchoolRequest): Promise<{ id: string; fullName: string; shortName: string; email: string; examUrl: string }> {
    return this.mutation((mutation) => {
      const response = mutation.school21!.saveSchool({ school });
      return {
        id: response.school!.id!,
        fullName: response.school!.fullName!,
        shortName: response.school!.shortName!,
        email: response.school!.email!,
        examUrl: response.school!.examUrl!,
      };
    });
  }

  /**
   * Мутация: SaveTaskAdditionalAttributesDefaultValues
   * Описание: Добавить дополнительные настройки для занятия (тип «Стажировка»)
   */
  async saveTaskAdditionalAttributesDefaultValues(taskId: string): Promise<{ taskId: string }> {
    return this.mutation((mutation) => {
      const response = mutation.school21!.saveTaskAdditionalAttributesDefaultValues({ taskId });
      return { taskId: response.taskId! };
    });
  }
}
