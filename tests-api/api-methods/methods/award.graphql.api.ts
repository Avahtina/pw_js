import { GraphQLClient } from '../graphql-client';
import * as schema from '../../../utils/graphql/generated/schema.generated';

export class AwardGraphqlApi extends GraphQLClient {
  /**
   * Мутация: createBadgeAward
   * Описание: Создать бейдж
   */
  async createBadgeAward(badgeAwardInputModel: schema.BadgeAwardInput, schoolId: string): Promise<{ id: string; name: string }> {
    return this.mutation((mutation) => {
      const response = mutation.award!.createBadgeAward({ badgeAwardInputModel, schoolId });
      return {
        id: response.id!,
        name: response.badge!.name!,
      };
    });
  }
}
