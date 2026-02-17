import { GraphQLClient } from '../graphql-client';

export class GamificationGraphqlApi extends GraphQLClient {
  /**
   * Запрос: getBadgeKinds
   * Описание: Получить список типов бейджей
   */
  async getBadgeKinds(): Promise<
    {
      id: number;
      name: string;
      order: number;
    }[]
  > {
    return this.query((query) => {
      const response = query.gamification!.getBadgeKinds;

      return response.map((item) => ({
        id: item.id!,
        name: item.name!,
        order: item.order!,
      }));
    });
  }
}
