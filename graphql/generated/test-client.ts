import { Cache, createClient, type QueryFetcher } from 'gqty';
import { generatedSchema, scalarsEnumsHash, type GeneratedSchema } from './schema.generated';

// Фетчер
const queryFetcher: QueryFetcher = async function ({ query, variables, operationName }) {
  try {
    const response = await fetch('https://sd01-platform.sdp.21-school.ru/services/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
        operationName,
      }),
    });

    console.log(
      'BODY:',
      JSON.stringify({
        query,
        variables,
        operationName,
      }),
    );
    console.log('Response status:', response.status);

    if (!response.ok) {
      throw new Error(`Network error: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('GraphQL result:', result);

    if (result.errors) {
      throw new Error(`GraphQL error: ${JSON.stringify(result.errors)}`);
    }

    return result;
  } catch (error) {
    console.error('queryFetcher error:', error);
    throw error;
  }
};

const cache = new Cache(undefined, {
  maxAge: 0,
  normalization: false,
});

export const testClient = createClient<GeneratedSchema>({
  schema: generatedSchema,
  scalars: scalarsEnumsHash,
  cache,
  fetchOptions: {
    fetcher: queryFetcher,
  },
});
