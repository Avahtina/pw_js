import { BaseRequests } from '../base-requests';
import { type DocumentNode, Kind, type OperationDefinitionNode } from 'graphql';

/**
 * Создает GraphQL-запросчик с базовой конфигурацией.
 * Обрабатывает операции запросов и мутаций с автоматическим извлечением имени операции.
 */
export function createGraphQLRequester(baseRequests: BaseRequests) {
  return async function requester<R, V>(doc: DocumentNode, vars?: V, options?: { headers?: Record<string, string> }): Promise<R> {
    const query = doc.loc?.source?.body;
    if (!query) throw new Error('Неверный DocumentNode: отсутствует исходный код запроса');

    const operationDef = doc.definitions.find(def => def.kind === Kind.OPERATION_DEFINITION) as OperationDefinitionNode | undefined;
    const operationName = operationDef?.name?.value;

    try {
      const response = await baseRequests.graphql<R>(query, vars as Record<string, unknown>, options?.headers, operationName);
      return response as unknown as R;
    } catch (error) {
      console.error('Ошибка GraphQL запроса:', error);
      throw error;
    }
  };
}
