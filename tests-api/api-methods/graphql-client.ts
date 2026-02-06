/* eslint-disable @typescript-eslint/member-ordering,@typescript-eslint/no-explicit-any,@typescript-eslint/no-unsafe-return */
import { Cache, createClient, type QueryFetcher } from 'gqty';
import { BaseRequests } from './base-requests';
import { generatedSchema, GeneratedSchema, scalarsEnumsHash } from '../../utils/graphql/generated/schema.generated';
import { ContextContainer } from '../../utils/context/default.context';
import ENV from '../../utils/ENV';

/**
 * Клиент-обёртка для работы с GraphQL поверх BaseRequests.
 * Предоставляет удобные методы `query` и `mutation`,
 * автоматически:
 * - отправляет запросы на /services/graphql
 * - сериализует payload
 * - обрабатывает статус ответа
 * - пробрасывает ошибки с деталями
 *
 * Использует кэширование и схему, сгенерированную из GraphQL-схемы.
 */
export class GraphQLClient extends BaseRequests {
  constructor(container: ContextContainer, baseurl: string) {
    super(container, baseurl);
  }

  /**
   * Выполняет GraphQL query-операцию.
   *
   * @param buildQuery — функция, получающая query-конструктор
   * @returns результат, типизированный на основании схемы
   */
  protected async query<T>(buildQuery: (query: typeof this.graphqlClient.query) => T): Promise<T> {
    return await this.graphqlClient.resolve(({ query }) => buildQuery(query));
  }

  /**
   * Выполняет GraphQL mutation-операцию.
   *
   * @param buildQuery - функция, получающая mutation-конструктор
   * @returns результат, типизированный по возвращаемым данным
   */
  protected async mutation<T>(buildQuery: (mutation: typeof this.graphqlClient.mutation) => T): Promise<T> {
    return await this.graphqlClient.resolve(({ mutation }) => buildQuery(mutation));
  }

  /**
   * Низкоуровневый fetcher, который:
   * - выполняет POST /services/graphql
   * - передаёт query, variables и operationName
   * - устанавливает обязательные заголовки платформы
   * - выбрасывает ошибку с подробностями, если статус ≠ 200
   *
   * Используется внутренне библиотекой `graphql-ts-client`.
   */
  private queryFetcher: QueryFetcher = async ({ query, variables, operationName }) => {
    const response = await this.post<any>('/services/graphql', JSON.stringify({ query, variables, operationName }), {
      'Content-Type': 'application/json',
      'x-edu-org-unit-id': ENV.PLATFORM_ORG_UNIT_ID,
      'x-edu-product-id': ENV.PLATFORM_PRODUCT_ID,
    });
    console.log('++++++++++++++++++++++++++++++++++++++++++++');
    console.log(query);
    console.log(variables);
    console.log('++++++++++++++++++++++++++++++++++++++++++++');

    if (response?.getStatus !== 200) {
      const status = response?.getStatus || 'unknown';
      const body = response?.getBody ? JSON.stringify(response.getBody) : 'empty';
      const headers = response?.getHeaders ? JSON.stringify(response.getHeaders) : 'empty';
      throw new Error(`HTTP Error ${status} - Response: ${body} - Headers: ${headers}`);
    }

    return response.getBody;
  };

  /**
   * Кэш GraphQL-клиента.
   * maxAge: 0 - отключает TTL-кэширование
   * normalization: false - без нормализации сущностей
   */
  private cache = new Cache(undefined, {
    maxAge: 0,
    normalization: false,
  });

  /**
   * Инициализация GraphQL-клиента с:
   * - схемой (generatedSchema)
   * - обработкой scalar-типов
   * - собственным fetcher-ом
   */
  private graphqlClient = createClient<GeneratedSchema>({
    schema: generatedSchema,
    scalars: scalarsEnumsHash,
    cache: this.cache,
    fetchOptions: {
      fetcher: this.queryFetcher,
    },
  });
}
