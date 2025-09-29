/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseActionsApi } from "./base-actions.api";
import { BaseRequests } from "./base-requests";
import { Kind, type DocumentNode, type OperationDefinitionNode } from "graphql";

export function createGraphQLRequester(baseRequests: BaseRequests) {
  return async function requester<R, V>(
    doc: DocumentNode,
    vars?: V,
    options?: { headers?: Record<string, string> }
  ): Promise<R> {
    if (!doc.loc?.source?.body) {
      throw new Error("DocumentNode is missing source.body");
    }

    // Получаем текст запроса
    const query = doc.loc.source.body;

    // Вычисляем operationName из DocumentNode
    const operationDef = doc.definitions.find(
      def => def.kind === Kind.OPERATION_DEFINITION
    ) as OperationDefinitionNode | undefined;

    const operationName = operationDef?.name?.value;

    const payload: Record<string, any> = { query, variables: vars ?? {} };
    if (operationName) {
      payload.operationName = operationName;
    }

    // Логируем запрос
    console.log("GraphQL Request Payload:", JSON.stringify(payload, null, 2));
    console.log("Headers:", options?.headers ?? {});

    try {
      const response: BaseActionsApi<R> = await baseRequests.graphql<R>(
        query,
        vars as Record<string, unknown>,
        options?.headers,
        operationName
      );

      if (!response.getBody) {
        throw new Error("GraphQL response body is empty");
      }

      if (response.getGraphQLErrors()) {
        console.error("GraphQL errors:", response.getGraphQLErrors());
        throw new Error(
          `GraphQL errors: ${JSON.stringify(response.getGraphQLErrors())}`
        );
      }

      // Логируем успешный ответ
      console.log("GraphQL Response Body:", response.getBody);

      return response.getBody;
    } catch (error) {
      console.error("GraphQL request failed:", {
        error,
        query,
        variables: vars,
        headers: options?.headers,
        operationName,
      });

      throw error;
    }
  };
}
