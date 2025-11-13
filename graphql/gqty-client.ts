import { createClient } from 'gqty';
import { generatedSchema, QueryFetcher } from './gqty';

// Кастомный fetcher для тестов
const testFetcher: QueryFetcher = async (query, variables) => {
  const API_URL = process.env.API_URL || 'http://localhost:3000/api/graphql';

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(process.env.API_TOKEN && {
        Authorization: `Bearer ${process.env.API_TOKEN}`,
      }),
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await response.json();

  if (json.errors) {
    throw new Error(`GraphQL error: ${JSON.stringify(json.errors)}`);
  }

  return json;
};

// Создаем клиент с сгенерированной схемой
export const client = createClient({
  schema: generatedSchema,
  fetcher: testFetcher,
});

export const { query, mutation, resolved, graphql } = client;
