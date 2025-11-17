/* eslint-disable @typescript-eslint/member-ordering */
import { Cache, createClient, type QueryFetcher } from 'gqty';
import { BaseRequests } from './base-requests';
import { APIRequestContext } from '@playwright/test';
import { generatedSchema, GeneratedSchema, scalarsEnumsHash } from '../../utils/gql-shemas/generated/schema.generated';

export class GraphQLClient extends BaseRequests {
  constructor(context: APIRequestContext, baseurl: string) {
    super(context, baseurl);
  }

  queryFetcher: QueryFetcher = async ({ query, variables, operationName }) => {
    try {
      const response = await this.post<any>(
        '/services/graphql',
        JSON.stringify({
          query,
          variables,
          operationName,
        }),
        {
          'Content-Type': 'application/json',
        },
      );

      console.log(
        'BODY:',
        JSON.stringify({
          query,
          variables,
          operationName,
        }),
      );
      console.log('Response status:', response.getStatus);

      const result = response.getBody;
      console.log('GraphQL result:', result);

      if (result && result.errors) {
        throw new Error(`GraphQL error: ${JSON.stringify(result.errors)}`);
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return result;
    } catch (error) {
      console.error('queryFetcher error:', error);
      throw error;
    }
  };

  cache = new Cache(undefined, {
    maxAge: 0,
    normalization: false,
  });

  graphqlClient = createClient<GeneratedSchema>({
    schema: generatedSchema,
    scalars: scalarsEnumsHash,
    cache: this.cache,
    fetchOptions: {
      fetcher: this.queryFetcher,
    },
  });
}
